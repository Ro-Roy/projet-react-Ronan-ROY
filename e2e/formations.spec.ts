import { randomUUID } from 'node:crypto'
import { expect, test, type APIRequestContext, type Page } from '@playwright/test'

const api = (process.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '')
const adminEmail = process.env.ADMIN_EMAIL
const adminPassword = process.env.ADMIN_PASSWORD

function credentials() {
  if (!adminEmail || !adminPassword) throw new Error('Renseignez ADMIN_EMAIL et ADMIN_PASSWORD dans backend/.env ou dans l’environnement.')
  return { email: adminEmail, password: adminPassword }
}

async function signIn(page: Page, email: string, password: string) {
  await page.getByLabel('Email', { exact: true }).fill(email)
  await page.getByLabel('Mot de passe', { exact: true }).fill(password)
  const result = page.waitForResponse((response) => response.url() === `${api}/api/auth/login`)
  await page.getByRole('button', { name: 'Se connecter' }).click()
  const response = await result
  expect(response.status()).toBe(200)
  expect(response.headers()['access-control-allow-origin']).toBe('http://localhost:5123')
  return response
}

async function adminHeaders(request: APIRequestContext) {
  const response = await request.post(`${api}/api/auth/login`, { data: credentials() })
  expect(response.ok()).toBeTruthy()
  const { accessToken } = await response.json()
  return { Authorization: `Bearer ${accessToken}` }
}

async function createEmployee(request: APIRequestContext, headers: Record<string, string>, name: string, role = 'USER') {
  const password = randomUUID()
  const email = `${randomUUID()}@example.com`
  const response = await request.post(`${api}/api/users`, { headers, data: { displayName: name, email, password, role } })
  expect(response.status()).toBe(201)
  const { id } = await response.json()
  return { id: String(id), email, password }
}

test.beforeAll(async ({ request }) => {
  const headers = await adminHeaders(request)
  const reset = await request.delete(`${api}/api/simulation`, { headers })
  expect(reset.ok()).toBeTruthy()
})

test('CRUD administrateur et protection de la route', async ({ page }) => {
  const admin = credentials()
  const marker = randomUUID().slice(0, 8)
  const name = `Utilisateur ${marker}`
  const email = `${marker}@example.com`
  const password = randomUUID()

  await page.goto('/users')
  await expect(page).toHaveURL(/\/login$/)
  await signIn(page, admin.email, admin.password)
  await expect(page.getByRole('heading', { name: 'Utilisateurs' })).toBeVisible()
  await page.getByRole('link', { name: 'Créer un utilisateur' }).click()
  await page.getByLabel('Nom affiché').fill(name)
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Mot de passe initial').fill(password)
  await page.getByRole('button', { name: 'Créer', exact: true }).click()
  await page.getByRole('searchbox').fill(email)
  await expect(page.getByRole('table').getByText(name)).toBeVisible()

  await page.getByRole('button', { name: 'Déconnexion' }).click()
  await signIn(page, email, password)
  await expect(page.getByRole('heading', { name: 'Catalogue des formations' })).toBeVisible()
  await page.getByRole('link', { name: 'Mes formations' }).click()
  await expect(page.getByText('Aucune inscription.')).toBeVisible()
  await page.goto('/users', { waitUntil: 'domcontentloaded' })
  // Un rechargement efface la session en mémoire. La reconnexion avec ce compte applique le garde ADMIN.
  await signIn(page, email, password)
  await expect(page).toHaveURL('http://localhost:5123/')
  await expect(page.getByRole('link', { name: 'Utilisateurs' })).toHaveCount(0)

  await page.getByRole('button', { name: 'Déconnexion' }).click()
  await signIn(page, admin.email, admin.password)
  await page.getByRole('link', { name: 'Utilisateurs' }).click()
  await page.getByRole('searchbox').fill(email)
  await page.getByRole('link', { name: `Modifier ${name}` }).click()
  await page.getByLabel('Nom affiché').fill(`${name} modifié`)
  await page.getByLabel('Compte actif').uncheck()
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await page.getByRole('searchbox').fill(email)
  const row = page.getByRole('row').filter({ hasText: email })
  await expect(row.getByText('Désactivé')).toBeVisible()
  await row.getByRole('link', { name: `Modifier ${name} modifié` }).click()
  await page.getByRole('button', { name: 'Supprimer', exact: true }).click()
  await page.getByRole('button', { name: 'Annuler', exact: true }).click()
  await expect(page.getByLabel('Nom affiché')).toHaveValue(`${name} modifié`)
  await page.getByRole('button', { name: 'Supprimer', exact: true }).click()
  await page.getByRole('button', { name: 'Confirmer la suppression' }).click()
  await page.getByRole('searchbox').fill(email)
  await expect(page.getByText('Aucun utilisateur trouvé.')).toBeVisible()
})

test('publication, demande, décision du manager et promotion de la liste d’attente', async ({ browser, page, request }) => {
  const admin = credentials()
  const headers = await adminHeaders(request)
  const marker = randomUUID().slice(0, 8)
  const course = `Formation ${marker}`
  const managerName = `Manager ${marker}`
  const names = [`Alice ${marker}`, `Bob ${marker}`, `Camille ${marker}`]
  const manager = await createEmployee(request, headers, managerName)
  const employees = await Promise.all(names.map((name) => createEmployee(request, headers, name)))

  for (const employee of employees) {
    const response = await request.put(`${api}/api/training/admin/reports/${employee.id}`, { headers, data: { managerId: manager.id } })
    expect(response.ok()).toBeTruthy()
  }

  await page.goto('/')
  await signIn(page, admin.email, admin.password)
  await page.getByLabel('Titre').fill(course)
  await page.getByLabel('Thème', { exact: true }).filter({ visible: true }).last().fill('Développement')
  await page.getByLabel('Formateur').selectOption({ label: managerName })
  await page.getByLabel('Description').fill('Formation de validation Playwright')
  await page.getByRole('button', { name: 'Créer', exact: true }).click()
  await expect(page.getByText('Formation créée.')).toBeVisible()
  await page.getByRole('searchbox').fill(course)
  await page.getByRole('button', { name: '+ Session', exact: true }).click()
  const start = new Date(Date.now() + 10 * 86_400_000)
  const end = new Date(start.getTime() + 7 * 3_600_000)
  const room = `Salle ${marker}`
  await page.getByLabel('Début').fill(start.toISOString().slice(0, 16))
  await page.getByLabel('Fin').fill(end.toISOString().slice(0, 16))
  await page.getByLabel('Lieu').fill(room)
  await page.getByLabel('Places', { exact: true }).fill('1')
  await page.getByRole('button', { name: 'Ajouter' }).click()
  await expect(page.getByText('Session ajoutée.')).toBeVisible()
  await page.getByRole('link', { name: new RegExp(room) }).click()
  const sessionUrl = page.url()

  const employeePages = await Promise.all(employees.map(async ({ email, password }) => {
    const employeePage = await browser.newPage()
    await employeePage.goto(sessionUrl)
    await signIn(employeePage, email, password)
    await employeePage.getByRole('button', { name: 'Demander l’inscription' }).click()
    await expect(employeePage.getByText('Demande envoyée.')).toBeVisible()
    return employeePage
  }))
  const managerPage = await browser.newPage()
  await managerPage.goto('http://localhost:5123/approvals')
  await signIn(managerPage, manager.email, manager.password)
  for (const name of names.slice(0, 2)) {
    await managerPage.getByRole('form', { name: `Décision pour ${name}` })
      .getByRole('button', { name: 'Accepter' }).click()
  }
  await managerPage.getByLabel(`Motif de refus pour ${names[2]}`).fill('Créneau indisponible')
  await managerPage.getByRole('form', { name: `Décision pour ${names[2]}` }).getByRole('button', { name: 'Refuser' }).click()
  await expect(managerPage.getByText('Aucune demande en attente.')).toBeVisible()

  const [alice, bob, camille] = employeePages
  for (const employeePage of employeePages) await employeePage.getByRole('link', { name: 'Mes formations' }).click()
  await expect(alice.getByRole('table').getByText('Confirmée')).toBeVisible()
  await expect(bob.getByRole('table').getByText('Liste d’attente #1')).toBeVisible()
  await expect(camille.getByText('Créneau indisponible')).toBeVisible()
  await alice.getByRole('link', { name: course }).click()
  await alice.getByRole('button', { name: 'Me désinscrire' }).click()
  await expect(alice.getByText('Désinscription enregistrée.')).toBeVisible()
  await bob.getByRole('link', { name: course }).click()
  await expect(bob.getByRole('status').getByText('Confirmée')).toBeVisible()

  await page.getByRole('link', { name: 'Statistiques' }).click()
  if (start.getUTCFullYear() !== new Date().getUTCFullYear()) {
    await page.getByRole('button', { name: `${start.getUTCFullYear()} →` }).click()
  }
  await expect(page.getByRole('progressbar', { name: new RegExp(course) })).toHaveAttribute('value', '1')
  await Promise.all([...employeePages, managerPage].map((current) => current.context().close()))
})

test('renouvellement partagé et traitement du refus du refresh', async ({ page, request }) => {
  const headers = await adminHeaders(request)
  const employee = await createEmployee(request, headers, 'Renouvellement Playwright', 'ADMIN')
  await page.goto('/')
  const response = await signIn(page, employee.email, employee.password)
  const { expiresIn } = await response.json()
  await expect(page.getByRole('heading', { name: 'Catalogue des formations' })).toBeVisible()
  await page.getByRole('link', { name: 'Mes formations' }).click()
  await expect(page.getByText('Aucune inscription.')).toBeVisible()
  let refreshes = 0
  page.on('request', (entry) => { if (entry.url().endsWith('/api/auth/refresh')) refreshes += 1 })
  await page.clock.setFixedTime(Date.now() + (expiresIn + 2) * 1000)
  const refreshed = page.waitForResponse((result) => result.url().endsWith('/api/auth/refresh'))
  await page.getByRole('link', { name: 'Catalogue', exact: true }).click()
  expect((await refreshed).status()).toBe(200)
  await expect(page.getByRole('heading', { name: 'Nouvelle formation' })).toBeVisible()
  expect(refreshes).toBe(1)
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0])

  const disabled = await request.put(`${api}/api/users/${employee.id}`, {
    headers, data: { email: employee.email, displayName: 'Renouvellement Playwright', role: 'USER', enabled: false },
  })
  expect(disabled.ok()).toBeTruthy()
  await page.clock.setFixedTime(Date.now() + 2 * (expiresIn + 2) * 1000)
  const refused = page.waitForResponse((result) => result.url().endsWith('/api/auth/refresh'))
  await page.getByRole('link', { name: 'Mes formations' }).click()
  expect((await refused).status()).toBe(401)
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByText('Votre session a expiré. Reconnectez-vous.')).toBeVisible()
})

test('une panne simulée du catalogue laisse un réessai fonctionnel', async ({ page, request }) => {
  const admin = credentials()
  const headers = await adminHeaders(request)
  try {
    const failure = await request.put(`${api}/api/simulation/failure`, { headers, data: { mode: 'FIXED', status: 503 } })
    expect(failure.ok()).toBeTruthy()
    await page.goto('/')
    await signIn(page, admin.email, admin.password)
    const retry = page.getByRole('button', { name: 'Réessayer' }).first()
    await expect(retry).toBeVisible()
    await expect(page.getByRole('status').filter({ hasText: 'Chargement' })).toHaveCount(0)
    const reset = await request.delete(`${api}/api/simulation`, { headers })
    expect(reset.ok()).toBeTruthy()
    await retry.click()
    await expect(retry).toHaveCount(1)
    await page.getByRole('button', { name: 'Réessayer' }).click()
    await expect(page.getByRole('heading', { name: 'Nouvelle formation' })).toBeVisible()
  } finally {
    await request.delete(`${api}/api/simulation`, { headers })
  }
})

test('émargement du formateur et attestation du salarié présent', async ({ browser, page, request }) => {
  test.setTimeout(60_000)
  const headers = await adminHeaders(request)
  const marker = randomUUID().slice(0, 8)
  const courseTitle = `Émargement ${marker}`
  const participant = `Participant ${marker}`
  const [trainer, employee] = await Promise.all([
    createEmployee(request, headers, `Formateur ${marker}`),
    createEmployee(request, headers, participant),
  ])
  const login = await request.post(`${api}/api/auth/login`, { data: { email: employee.email, password: employee.password } })
  expect(login.ok()).toBeTruthy()
  const employeeHeaders = { Authorization: `Bearer ${(await login.json()).accessToken}` }
  const course = await request.post(`${api}/api/training/courses`, {
    headers, data: { title: courseTitle, theme: 'Validation', description: 'Vérifier l’émargement', durationHours: 2, trainerId: trainer.id },
  })
  expect(course.status()).toBe(201)
  const { id } = await course.json()
  const start = Date.now() + 15_000
  const created = await request.post(`${api}/api/training/courses/${id}/sessions`, {
    headers, data: { start: new Date(start).toISOString(), end: new Date(start + 3000).toISOString(), location: 'Salle de test', seats: 2 },
  })
  expect(created.status()).toBe(201)
  const [session] = (await created.json()).sessions
  const enrollment = await request.post(`${api}/api/training/sessions/${session.id}/enrollments`, { headers: employeeHeaders })
  expect(enrollment.status()).toBe(201)
  const approval = await request.post(`${api}/api/training/enrollments/${(await enrollment.json()).id}/approve`, { headers })
  expect(approval.ok()).toBeTruthy()

  const sessionPath = `/sessions/${session.id}`
  await page.goto(sessionPath)
  await signIn(page, trainer.email, trainer.password)
  await expect(page.getByRole('heading', { name: 'Participants' })).toBeVisible()

  await expect.poll(async () => {
    const response = await request.get(`${api}/api/training/sessions/${session.id}`, { headers })
    return (await response.json()).session.past
  }, { timeout: 25_000 }).toBe(true)
  // Les jetons restent en mémoire, une nouvelle navigation complète demande une connexion.
  await page.reload()
  await signIn(page, trainer.email, trainer.password)
  await page.getByRole('checkbox', { name: 'Présent' }).check()
  await page.getByRole('button', { name: 'Enregistrer les présences' }).click()
  await expect(page.getByText('Présences enregistrées.')).toBeVisible()

  const employeePage = await browser.newPage()
  await employeePage.goto('http://localhost:5123/me')
  await signIn(employeePage, employee.email, employee.password)
  await employeePage.getByRole('row').filter({ hasText: courseTitle }).getByRole('button', { name: 'Attestation' }).click()
  await expect(employeePage.getByRole('heading', { name: 'Attestation de formation' })).toBeVisible()
  await expect(employeePage.getByRole('region', { name: 'Attestation' })).toContainText(participant)
  await employeePage.getByRole('button', { name: 'Fermer' }).click()
  await expect(employeePage.getByRole('heading', { name: 'Attestation de formation' })).toHaveCount(0)
  await employeePage.context().close()
})
