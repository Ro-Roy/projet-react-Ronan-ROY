import { query, request } from './client'
import type { CreateUser, Page, UpdateUser, UserDto } from './types'

const base = '/api/users'

export const users = {
  list: (page: number, search: string) => request<Page<UserDto>>(query(base, { page, search })),
  get: (id: string) => request<UserDto>(`${base}/${id}`),
  create: (body: CreateUser) => request<UserDto>(base, { method: 'POST', body }),
  update: (id: string, body: UpdateUser) => request<UserDto>(`${base}/${id}`, { method: 'PUT', body }),
  remove: (id: string) => request<void>(`${base}/${id}`, { method: 'DELETE' }),
}
