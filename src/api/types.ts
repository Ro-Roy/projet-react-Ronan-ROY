export type Role = 'ADMIN' | 'USER'

export interface UserDto {
  id: string
  email: string
  displayName: string
  role: Role
  enabled: boolean
  createdAt: string
  updatedAt: string
}

export type UserSummary = Pick<UserDto, 'id' | 'displayName'>
export type CreateUser = Pick<UserDto, 'email' | 'displayName' | 'role'> & { password: string }
export type UpdateUser = Pick<UserDto, 'email' | 'displayName' | 'role' | 'enabled'>

export interface TokenResponse {
  accessToken: string
  refreshToken: string
  expiresIn: number
  user: UserDto
}

export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export type EnrollmentStatus = 'REQUESTED' | 'CONFIRMED' | 'WAITLISTED' | 'REJECTED' | 'CANCELLED'

export interface CourseRequest {
  title: string
  theme: string
  trainerId: string
  durationHours: number
  description: string
}

export interface SessionRequest {
  start: string
  end: string
  location: string
  seats: number
}

export interface SessionDto extends SessionRequest {
  id: string
  courseId: string
  confirmed: number
  waitlisted: number
  remaining: number
  myStatus: EnrollmentStatus | null
  myWaitlistPosition: number | null
  myEnrollmentId: string | null
  past: boolean
}

export interface CourseDto extends CourseRequest {
  id: string
  trainerName: string
  sessions: SessionDto[]
}

export interface AttendeeDto {
  enrollmentId: string
  userId: string
  userName: string
  status: EnrollmentStatus
  waitlistPosition: number | null
  present: boolean | null
}

export interface SessionDetailDto {
  session: SessionDto
  courseTitle: string
  trainerName: string
  attendees: AttendeeDto[]
}

export interface EnrollmentDto {
  id: string
  sessionId: string
  userId: string
  userName: string
  courseTitle: string
  start: string
  end: string
  location: string
  status: EnrollmentStatus
  waitlistPosition: number | null
  reason: string | null
  present: boolean | null
  canCancel: boolean
}

export interface CertificateDto {
  userName: string
  courseTitle: string
  trainerName: string
  date: string
  hours: number
  reference: string
}

export interface StatsDto {
  year: number
  sessions: { sessionId: string; courseTitle: string; start: string; seats: number; confirmed: number; rate: number }[]
  hoursByEmployee: { userId: string; userName: string; hours: number }[]
}
