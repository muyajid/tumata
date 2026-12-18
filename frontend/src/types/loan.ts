import type { LoanStatus } from '../constant/loan-status'
import type { UnitStatus } from '../constant/unit-status'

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
  reviewedBy?: string | null
  reviewedAt?: string | null
  handedOverBy?: string | null
  handedOverAt?: string | null
  returnCheckedBy?: string | null
  returnCheckedAt?: string | null
  returnNote?: string | null
  returnImages?: string[] | null
  status: LoanStatus
  createdAt: string
  updatedAt?: string
  rejectedReason?: string | null
}

export interface CreateLoanPayload {
  unitId: string
  // User tidak mengirim userId; backend mengambilnya dari access token.
  userId?: string
  purpose: string
  borrowedDate: string
  returnDate: string
}

export interface CreatedLoan {
  code: string
  status: LoanStatus
}

export interface AvailableUnit {
  id: string
  code: string
  imgUrl: string | null
  status: UnitStatus
}
