import type { LoanStatus } from '../constant/loan-status'

export interface LoanUser {
  username: string
  phone: string
  email: string
  departmentName?: string | null
}

export interface Loan {
  id: string
  code: string
  user: LoanUser
  unitCode: string
  unitImgUrl?: string | null
  itemName: string
  locationName?: string
  departmentName?: string
  borrowedDate: string
  returnDate: string
  actualReturnDate?: string | null
  purpose?: string
  status: LoanStatus
  createdAt: string
  updatedAt?: string
  rejectedReason?: string | null
}
