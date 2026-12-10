import { createError } from "../exceptions/error.exception";
import { LoanStatus } from "../modules/loan/loan.dto";

export const resolveLoanStatus = (current: LoanStatus, returnDate: Date): LoanStatus => {
    const now = new Date();

    if (current === "Dipinjam" && now > returnDate) {
        return "Terlambat"
    }
    return current;
}

export const validateLoanDate = (borrowedDate: string, returnDate: string) => {
    const dateBorrowed = new Date(borrowedDate);
    const dateReturned = new Date(returnDate);
    
    const isNotDate = Number.isNaN(dateBorrowed.getTime()) || Number.isNaN(dateReturned.getTime())
    if (isNotDate) throw createError(400, "Format tanggal tidak valid");

    if (dateBorrowed.setSeconds(0,0) < new Date().setSeconds(0,0)) {
        throw createError(400, "Waktu mulai pinjam harus hari ini atau setelahnya")
    }

    return {
        dateBorrowed,
        dateReturned
    }
}