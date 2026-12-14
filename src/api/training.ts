import { query, request } from './client'
import type { CertificateDto, CourseDto, CourseRequest, EnrollmentDto, EnrollmentStatus, SessionDetailDto, SessionRequest, StatsDto, UserSummary } from './types'

const base = '/api/training'

export const training = {
  catalog: (theme?: string, search?: string) =>
    request<CourseDto[]>(query(`${base}/courses`, { theme, search })),
  createCourse: (body: CourseRequest) =>
    request<CourseDto>(`${base}/courses`, { method: 'POST', body }),
  addSession: (courseId: string, session: SessionRequest) =>
    request<CourseDto>(`${base}/courses/${courseId}/sessions`, {
      method: 'POST',
      body: { ...session, start: new Date(session.start).toISOString(), end: new Date(session.end).toISOString() },
    }),
  getSession: (id: string) => request<SessionDetailDto>(`${base}/sessions/${id}`),
  enroll: (id: string) =>
    request<EnrollmentDto>(`${base}/sessions/${id}/enrollments`, { method: 'POST' }),
  cancel: (id: string) =>
    request<EnrollmentDto>(`${base}/sessions/${id}/enrollments/me`, { method: 'DELETE' }),
  myEnrollments: () => request<EnrollmentDto[]>(`${base}/me/enrollments`),
  teamEnrollments: (status: EnrollmentStatus) =>
    request<EnrollmentDto[]>(query(`${base}/team/enrollments`, { status })),
  approve: (id: string) =>
    request<EnrollmentDto>(`${base}/enrollments/${id}/approve`, { method: 'POST' }),
  reject: (id: string, reason: string) =>
    request<EnrollmentDto>(`${base}/enrollments/${id}/reject`, { method: 'POST', body: { reason } }),
  attendance: (id: string, presentUserIds: string[]) =>
    request<SessionDetailDto>(`${base}/sessions/${id}/attendance`, { method: 'PUT', body: { presentUserIds } }),
  certificate: (id: string) => request<CertificateDto>(`${base}/enrollments/${id}/certificate`),
  stats: (year: number) => request<StatsDto>(query(`${base}/admin/stats`, { year })),
  candidates: () => request<UserSummary[]>(`${base}/candidates`),
}
