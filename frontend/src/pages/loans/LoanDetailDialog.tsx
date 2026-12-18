import { useCallback, useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import type { ReactNode } from "react";
import {
  AlertTriangle,
  Ban,
  Building2,
  Camera,
  Check,
  ImagePlus,
  Mail,
  MapPin,
  Package,
  Phone,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { Alert } from "../../components/common/Alert";
import { Badge } from "../../components/common/Badge";
import { Button } from "../../components/common/Button";
import { ConfirmDialog } from "../../components/common/ConfirmDialog";
import { Loader } from "../../components/common/Loader";
import { Modal } from "../../components/common/Modal";
import { Textarea } from "../../components/common/Textarea";
import { LOAN_REJECTION_REASON_OPTIONS } from "../../constant/loan-rejection-reason";
import { LOAN_STATUSES, LOAN_STATUS_BADGE } from "../../constant/loan-status";
import {
  approveLoan,
  cancelLoan,
  getLoan,
  handOverLoan,
  rejectLoan,
  returnLoan,
} from "../../services/loan";
import type { Loan } from "../../types/loan";
import { formatDateTime, getOverdueDuration } from "../../utils/date";
import { getErrorMessage } from "../../utils/error";
import { compressImage, formatFileSize } from "../../utils/image";

interface LoanDetailDialogProps {
  loanId: string;
  isAdmin: boolean;
  isUser: boolean;
  onClose: () => void;
  onChanged: () => void;
  onNotify: (message: string, variant: "success" | "error") => void;
}

/* ---------- Bagian kecil untuk layout ---------- */

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h4 className="mb-2 text-sm font-semibold text-gray-900">{title}</h4>
      {children}
    </section>
  );
}

function ContactRow({
  icon,
  children,
}: {
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2 text-sm text-gray-600">
      <span className="shrink-0 text-gray-400">{icon}</span>
      <span className="truncate">{children}</span>
    </div>
  );
}

interface TimelineItem {
  label: string;
  value: string;
  tone: "default" | "danger" | "success";
}

interface ReturnPhoto {
  file: File;
  previewUrl: string;
  originalSize: number;
}

function Timeline({ items }: { items: TimelineItem[] }) {
  const dotTone = {
    default: "border-blue-500 bg-white",
    danger: "border-red-500 bg-red-500",
    success: "border-green-600 bg-green-600",
  } as const;

  return (
    <ol className="rounded-lg border border-gray-200 bg-white px-4 py-3">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <li key={item.label} className="relative flex gap-3 pb-4 last:pb-0">
            {!isLast ? (
              <span
                className="absolute top-4 bottom-0 left-[5px] w-px bg-gray-200"
                aria-hidden="true"
              />
            ) : null}
            <span
              className={`relative mt-1 h-[11px] w-[11px] shrink-0 rounded-full border-2 ${dotTone[item.tone]}`}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-xs text-gray-500">{item.label}</p>
              <p className="text-sm font-medium text-gray-900">{item.value}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function LoanDetailDialog({
  loanId,
  isAdmin,
  isUser,
  onClose,
  onChanged,
  onNotify,
}: LoanDetailDialogProps) {
  const [loan, setLoan] = useState<Loan | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isApproveOpen, setIsApproveOpen] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [isHandOverOpen, setIsHandOverOpen] = useState(false);
  const [isReturnMode, setIsReturnMode] = useState(false);
  const [isReturnConfirmOpen, setIsReturnConfirmOpen] = useState(false);
  const [returnPhotos, setReturnPhotos] = useState<ReturnPhoto[]>([]);
  const [returnNote, setReturnNote] = useState("");
  const [returnError, setReturnError] = useState("");
  const [isCompressingReturnPhoto, setIsCompressingReturnPhoto] =
    useState(false);
  const [isReturning, setIsReturning] = useState(false);
  const [returnProgress, setReturnProgress] = useState(0);
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectionReasonError, setRejectionReasonError] = useState("");
  const [isApproving, setIsApproving] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [isHandingOver, setIsHandingOver] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const loadLoan = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError("");

    try {
      const response = await getLoan(loanId);
      setLoan(response.data);
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setIsLoading(false);
    }
  }, [loanId]);

  useEffect(() => {
    let active = true;

    void getLoan(loanId)
      .then((response) => {
        if (active) setLoan(response.data);
      })
      .catch((loadError) => {
        if (active) setError(getErrorMessage(loadError));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loanId]);

  useEffect(() => {
    return () => {
      returnPhotos.forEach((photo) => URL.revokeObjectURL(photo.previewUrl));
    };
  }, [returnPhotos]);

  function closeRejectDialog(): void {
    if (isRejecting) return;
    setIsRejectOpen(false);
    setRejectionReason("");
    setRejectionReasonError("");
  }

  async function handleApprove(): Promise<void> {
    if (!loan) return;
    setIsApproving(true);

    try {
      const response = await approveLoan(loan.id);
      onNotify(
        `Pengajuan ${response.data.code} diterima dengan status ${response.data.status}.`,
        "success",
      );
      setIsApproveOpen(false);
      onChanged();
      await loadLoan();
    } catch (actionError) {
      onNotify(getErrorMessage(actionError), "error");
    } finally {
      setIsApproving(false);
    }
  }

  async function handleReject(): Promise<void> {
    if (!loan) return;

    const reason = rejectionReason.trim();
    if (!reason) {
      setRejectionReasonError("Alasan penolakan wajib diisi.");
      return;
    }

    setRejectionReasonError("");
    setIsRejecting(true);

    try {
      const response = await rejectLoan(loan.id, reason);
      onNotify(
        `Pengajuan ${response.data.code} ditolak dengan status ${response.data.status}.`,
        "success",
      );
      setIsRejectOpen(false);
      setRejectionReason("");
      onChanged();
      await loadLoan();
    } catch (actionError) {
      onNotify(getErrorMessage(actionError), "error");
    } finally {
      setIsRejecting(false);
    }
  }

  async function handleHandOver(): Promise<void> {
    if (!loan) return;
    setIsHandingOver(true);

    try {
      const response = await handOverLoan(loan.id);
      onNotify(
        `Peminjaman ${response.data.code} diserahkan dengan status ${response.data.status}.`,
        "success",
      );
      setIsHandOverOpen(false);
      onChanged();
      await loadLoan();
    } catch (actionError) {
      onNotify(getErrorMessage(actionError), "error");
    } finally {
      setIsHandingOver(false);
    }
  }

  async function handleCancel(): Promise<void> {
    if (!loan) return;
    setIsCancelling(true);

    try {
      const response = await cancelLoan(loan.id);
      onNotify(
        `Pengajuan ${response.data.code} dibatalkan dengan status ${response.data.status}.`,
        "success",
      );
      setIsCancelOpen(false);
      onChanged();
      await loadLoan();
    } catch (actionError) {
      onNotify(getErrorMessage(actionError), "error");
    } finally {
      setIsCancelling(false);
    }
  }

  function closeReturnMode(): void {
    if (isReturning || isCompressingReturnPhoto) return;
    setIsReturnMode(false);
    setIsReturnConfirmOpen(false);
    setReturnError("");
  }

  async function handleReturnPhotoChange(
    event: ChangeEvent<HTMLInputElement>,
  ): Promise<void> {
    const selected = event.target.files?.[0] ?? null;
    event.target.value = "";

    setReturnError("");
    if (!selected) return;

    if (returnPhotos.length >= 3) {
      setReturnError("Foto kondisi barang maksimal 3.");
      return;
    }

    if (!selected.type.startsWith("image/")) {
      setReturnError("File harus berupa gambar (JPG/PNG).");
      return;
    }

    setIsCompressingReturnPhoto(true);
    try {
      const compressed = await compressImage(selected);
      setReturnPhotos((current) => [
        ...current,
        {
          file: compressed,
          previewUrl: URL.createObjectURL(compressed),
          originalSize: selected.size,
        },
      ]);
    } catch (photoError) {
      setReturnError(
        photoError instanceof Error
          ? photoError.message
          : "Gagal mengompres foto.",
      );
    } finally {
      setIsCompressingReturnPhoto(false);
    }
  }

  function removeReturnPhoto(index: number): void {
    setReturnPhotos((current) => {
      const removed = current[index];
      if (removed) URL.revokeObjectURL(removed.previewUrl);
      return current.filter((_, photoIndex) => photoIndex !== index);
    });
  }

  async function handleReturn(): Promise<void> {
    if (!loan) return;

    if (returnPhotos.length === 0) {
      setReturnError("Minimal 1 foto kondisi barang wajib diunggah.");
      setIsReturnConfirmOpen(false);
      return;
    }

    setIsReturning(true);
    setReturnProgress(0);
    setReturnError("");

    try {
      const response = await returnLoan(
        loan.id,
        returnPhotos.map((photo) => photo.file),
        returnNote,
        setReturnProgress,
      );
      onNotify(
        `Peminjaman ${response.data.code} dikembalikan dengan status ${response.data.status}.`,
        "success",
      );
      setIsReturnConfirmOpen(false);
      setIsReturnMode(false);
      setReturnPhotos([]);
      setReturnNote("");
      onChanged();
      await loadLoan();
    } catch (actionError) {
      setReturnError(getErrorMessage(actionError));
      setIsReturnConfirmOpen(false);
    } finally {
      setIsReturning(false);
    }
  }

  const canApproveOrReject = isAdmin && loan?.status === LOAN_STATUSES.PENDING;
  const canHandOver = isAdmin && loan?.status === LOAN_STATUSES.APPROVED;
  const canReturn =
    isAdmin &&
    (loan?.status === LOAN_STATUSES.BORROWED ||
      loan?.status === LOAN_STATUSES.OVERDUE);
  const canCancel = isUser && loan?.status === LOAN_STATUSES.PENDING;

  /* ---------- Data turunan untuk tampilan ---------- */

  const isOverdue = loan?.status === LOAN_STATUSES.OVERDUE;

  const timelineItems: TimelineItem[] = loan
    ? [
        {
          label: "Mulai dipinjam",
          value: formatDateTime(loan.borrowedDate),
          tone: "default",
        },
        {
          label: "Batas pengembalian",
          value: formatDateTime(loan.returnDate),
          tone: isOverdue ? "danger" : "default",
        },
        ...(loan.actualReturnDate
          ? [
              {
                label: "Dikembalikan pada",
                value: formatDateTime(loan.actualReturnDate),
                tone: "success" as const,
              },
            ]
          : []),
      ]
    : [];

  const processHistory = loan
    ? [
        {
          label: "Ditinjau oleh",
          person: loan.reviewedBy,
          at: loan.reviewedAt,
        },
        {
          label: "Diserahkan oleh",
          person: loan.handedOverBy,
          at: loan.handedOverAt,
        },
        {
          label: "Pengembalian diperiksa oleh",
          person: loan.returnCheckedBy,
          at: loan.returnCheckedAt,
        },
      ].filter((entry) => entry.person)
    : [];

  const returnImages = loan?.returnImages ?? [];

  return (
    <>
      <Modal
        open
        title={
          isReturnMode
            ? "Konfirmasi pengembalian"
            : loan
              ? `Detail ${loan.code}`
              : "Detail peminjaman"
        }
        onClose={isReturnMode ? closeReturnMode : onClose}
        closeDisabled={isReturning || isCompressingReturnPhoto}
        size="md"
        footer={
          isLoading ? undefined : isReturnMode ? (
            <>
              <Button
                variant="secondary"
                onClick={closeReturnMode}
                disabled={isReturning || isCompressingReturnPhoto}
              >
                Batal
              </Button>
              <Button
                onClick={() => setIsReturnConfirmOpen(true)}
                loading={isReturning}
                disabled={
                  isCompressingReturnPhoto ||
                  isReturning ||
                  returnPhotos.length === 0
                }
              >
                Konfirmasi pengembalian
              </Button>
            </>
          ) : canApproveOrReject ? (
            <>
              <Button
                variant="secondary"
                className="border-red-300 text-red-700 hover:border-red-400 hover:bg-red-50"
                onClick={() => setIsRejectOpen(true)}
              >
                <X className="h-4 w-4" aria-hidden="true" />
                Tolak
              </Button>
              <Button
                variant="secondary"
                className="border-blue-300 text-blue-700 hover:border-blue-400 hover:bg-blue-50"
                onClick={() => setIsApproveOpen(true)}
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                Terima
              </Button>
            </>
          ) : canHandOver ? (
            <Button
              variant="secondary"
              className="border-blue-300 text-blue-700 hover:border-blue-400 hover:bg-blue-50"
              onClick={() => setIsHandOverOpen(true)}
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              Serahkan
            </Button>
          ) : canReturn ? (
            <Button
              variant="secondary"
              className="border-blue-300 text-blue-700 hover:border-blue-400 hover:bg-blue-50"
              onClick={() => setIsReturnMode(true)}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Konfirmasi pengembalian
            </Button>
          ) : canCancel ? (
            <Button
              variant="secondary"
              className="border-red-300 text-red-700 hover:border-red-400 hover:bg-red-50"
              onClick={() => setIsCancelOpen(true)}
            >
              <Ban className="h-4 w-4" aria-hidden="true" />
              Batalkan pengajuan
            </Button>
          ) : undefined
        }
      >
        {isReturnMode ? (
          <div className="space-y-4">
            <div className="rounded-lg bg-blue-50 px-3 py-2.5 text-sm text-gray-700">
              Konfirmasi pengembalian{" "}
              <span className="font-mono font-medium text-gray-900">
                {loan?.code}
              </span>
            </div>

            {returnError ? <Alert variant="error">{returnError}</Alert> : null}

            <div>
              <p className="mb-2 text-sm font-medium text-gray-700">
                Foto kondisi barang
              </p>
              <p className="mb-2 text-xs text-gray-500">
                Unggah 1–3 foto. Setiap foto dikompresi maksimal 2 MB.
              </p>

              {returnPhotos.length < 3 ? (
                <div className="mb-3 grid grid-cols-2 gap-2">
                  <label className="flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors duration-150 hover:bg-blue-50 hover:text-blue-700 focus-within:ring-2 focus-within:ring-blue-500 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50">
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    Pilih galeri
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(event) => void handleReturnPhotoChange(event)}
                      disabled={
                        isCompressingReturnPhoto ||
                        isReturning ||
                        returnPhotos.length >= 3
                      }
                      className="sr-only"
                    />
                  </label>

                  <label className="flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors duration-150 hover:bg-blue-50 hover:text-blue-700 focus-within:ring-2 focus-within:ring-blue-500 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50">
                    <Camera className="h-4 w-4" aria-hidden="true" />
                    Ambil kamera
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={(event) => void handleReturnPhotoChange(event)}
                      disabled={
                        isCompressingReturnPhoto ||
                        isReturning ||
                        returnPhotos.length >= 3
                      }
                      className="sr-only"
                    />
                  </label>
                </div>
              ) : null}

              {isCompressingReturnPhoto ? (
                <div className="mb-3 flex items-center gap-2 rounded-lg border border-gray-200 p-2 text-sm text-gray-600">
                  <Loader size="sm" label="Mengompres foto..." />
                </div>
              ) : null}

              <ul className="grid grid-cols-3 gap-2">
                {returnPhotos.map((photo, index) => (
                  <li key={photo.previewUrl} className="relative">
                    <img
                      src={photo.previewUrl}
                      alt={`Foto kondisi barang ${index + 1}`}
                      className="aspect-square w-full rounded-lg border border-gray-200 bg-gray-50 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeReturnPhoto(index)}
                      disabled={isReturning}
                      aria-label={`Hapus foto kondisi ${index + 1}`}
                      title="Hapus foto"
                      className="absolute -right-1.5 -top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full border border-red-200 bg-white text-red-600 shadow-xs hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <p className="mt-1 truncate text-[11px] text-gray-500">
                      {formatFileSize(photo.originalSize)} →{" "}
                      {formatFileSize(photo.file.size)}
                    </p>
                  </li>
                ))}

                {returnPhotos.length < 3
                  ? Array.from({ length: 3 - returnPhotos.length }).map(
                      (_, index) => (
                        <li
                          key={`empty-${index}`}
                          className="flex aspect-square items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 text-gray-400"
                          aria-label="Kotak foto kosong"
                        >
                          <ImagePlus className="h-7 w-7" aria-hidden="true" />
                        </li>
                      ),
                    )
                  : null}
              </ul>
            </div>

            <Textarea
              id="return-note"
              label="Catatan pengembalian (opsional)"
              value={returnNote}
              onChange={(event) => setReturnNote(event.target.value)}
              placeholder="Tambahkan catatan kondisi barang saat dikembalikan..."
              maxLength={1000}
              rows={2}
              hint="Opsional, maksimal 1000 karakter."
              disabled={isReturning}
            />

            {isReturning ? (
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Mengunggah foto...</span>
                  <span>{returnProgress}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-[width] duration-150"
                    style={{ width: `${returnProgress}%` }}
                  />
                </div>
              </div>
            ) : null}
          </div>
        ) : isLoading ? (
          <div className="flex min-h-32 items-center justify-center">
            <Loader />
          </div>
        ) : error ? (
          <div className="space-y-3">
            <Alert variant="error">{error}</Alert>
            <Button variant="secondary" onClick={() => void loadLoan()}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Coba lagi
            </Button>
          </div>
        ) : loan ? (
          <div className="space-y-5">
            {/* Ringkasan barang + status */}
            <div className="flex items-start gap-4">
              {loan.unitImgUrl ? (
                <img
                  src={loan.unitImgUrl}
                  alt={loan.itemName}
                  className="h-20 w-20 shrink-0 rounded-lg border border-gray-200 bg-gray-50 object-cover"
                />
              ) : (
                <div
                  className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-gray-400"
                  aria-hidden="true"
                >
                  <Package className="h-8 w-8" />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <Badge variant={LOAN_STATUS_BADGE[loan.status]}>
                    {loan.status}
                  </Badge>
                  <span className="text-xs text-gray-500">
                    Dibuat {formatDateTime(loan.createdAt)}
                  </span>
                </div>
                <h3 className="truncate text-lg font-semibold text-gray-900">
                  {loan.itemName}
                </h3>
                <p className="text-sm text-gray-600">
                  Unit{" "}
                  <span className="font-mono font-medium text-gray-900">
                    {loan.unitCode}
                  </span>
                </p>
                {loan.locationName || loan.departmentName ? (
                  <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                    {loan.locationName ? (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {loan.locationName}
                      </span>
                    ) : null}
                    {loan.departmentName ? (
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {loan.departmentName}
                      </span>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>

            {/* Peringatan: terlambat / ditolak */}
            {isOverdue ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-medium text-red-800">
                    Peminjaman melewati batas waktu
                  </p>
                  <p className="text-xs text-red-700">
                    {getOverdueDuration(loan.returnDate)}
                  </p>
                </div>
              </div>
            ) : null}

            {loan.rejectedReason ? (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-3">
                <p className="text-sm font-medium text-red-800">
                  Alasan ditolak
                </p>
                <p className="mt-0.5 text-sm text-red-700">
                  {loan.rejectedReason}
                </p>
              </div>
            ) : null}

            {/* Peminjam */}
            <Section title="Peminjam">
              <div className="flex items-start gap-3 rounded-lg border border-gray-200 bg-white p-3.5">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-700"
                  aria-hidden="true"
                >
                  {loan.user.username.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div>
                    <p className="truncate text-sm font-semibold text-gray-900">
                      {loan.user.username}
                    </p>
                    {loan.user.departmentName ? (
                      <p className="truncate text-xs text-gray-500">
                        {loan.user.departmentName}
                      </p>
                    ) : null}
                  </div>
                  <ContactRow icon={<Mail className="h-3.5 w-3.5" />}>
                    {loan.user.email}
                  </ContactRow>
                  <ContactRow icon={<Phone className="h-3.5 w-3.5" />}>
                    {loan.user.phone}
                  </ContactRow>
                </div>
              </div>
            </Section>

            {/* Jadwal */}
            <Section title="Jadwal peminjaman">
              <Timeline items={timelineItems} />
            </Section>

            {/* Tujuan */}
            {loan.purpose ? (
              <Section title="Tujuan peminjaman">
                <p className="rounded-lg bg-gray-50 px-3.5 py-3 text-sm leading-relaxed text-gray-700">
                  {loan.purpose}
                </p>
              </Section>
            ) : null}

            {/* Riwayat proses */}
            {processHistory.length > 0 ? (
              <Section title="Riwayat proses">
                <dl className="divide-y divide-gray-100 rounded-lg border border-gray-200 bg-white">
                  {processHistory.map((entry) => (
                    <div
                      key={entry.label}
                      className="flex flex-col gap-0.5 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                    >
                      <dt className="text-xs text-gray-500">{entry.label}</dt>
                      <dd className="text-sm sm:text-right">
                        <span className="font-medium text-gray-900">
                          {entry.person}
                        </span>
                        {entry.at ? (
                          <span className="block text-xs text-gray-500">
                            {formatDateTime(entry.at)}
                          </span>
                        ) : null}
                      </dd>
                    </div>
                  ))}
                </dl>
              </Section>
            ) : null}

            {/* Foto pengembalian */}
            {returnImages.length > 0 ? (
              <Section title="Foto kondisi saat dikembalikan">
                <ul className="grid grid-cols-3 gap-2">
                  {returnImages.map((url, index) => (
                    <li key={url}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="block overflow-hidden rounded-lg border border-gray-200 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
                      >
                        <img
                          src={url}
                          alt={`Foto pengembalian ${index + 1}`}
                          className="aspect-square w-full bg-gray-50 object-cover transition-opacity duration-150 hover:opacity-25"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </Section>
            ) : null}

            {loan.returnNote ? (
              <p className="rounded-lg bg-gray-50 px-3.5 py-3 text-sm leading-relaxed break-words whitespace-pre-line text-gray-700">
                <span className="font-medium text-gray-900">Catatan:</span>{" "}
                {loan.returnNote}
              </p>
            ) : null}
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={isApproveOpen}
        title="Terima pengajuan peminjaman?"
        confirmLabel="Ya, terima"
        loading={isApproving}
        onConfirm={() => void handleApprove()}
        onCancel={() => {
          if (!isApproving) setIsApproveOpen(false);
        }}
        message={
          loan ? (
            <div className="space-y-1.5">
              <p>
                Pengajuan{" "}
                <span className="font-mono font-medium">{loan.code}</span> akan
                disetujui.
              </p>
              <p className="text-gray-600">
                {loan.user.username} · {loan.itemName} ({loan.unitCode})
              </p>
            </div>
          ) : null
        }
      />

      <ConfirmDialog
        open={isHandOverOpen}
        title="Serahkan barang peminjaman?"
        confirmLabel="Ya, serahkan"
        loading={isHandingOver}
        onConfirm={() => void handleHandOver()}
        onCancel={() => {
          if (!isHandingOver) setIsHandOverOpen(false);
        }}
        message={
          loan ? (
            <div className="space-y-1.5">
              <p>
                Peminjaman{" "}
                <span className="font-mono font-medium">{loan.code}</span> akan
                diserahkan kepada {loan.user.username}.
              </p>
              <p className="text-gray-600">
                {loan.itemName} ({loan.unitCode})
              </p>
            </div>
          ) : null
        }
      />

      <ConfirmDialog
        open={isReturnConfirmOpen}
        title="Konfirmasi pengembalian barang?"
        confirmLabel="Konfirmasi"
        loading={isReturning}
        onConfirm={() => void handleReturn()}
        onCancel={() => {
          if (!isReturning) setIsReturnConfirmOpen(false);
        }}
        message={
          loan ? (
            <div className="space-y-1.5">
              <p>
                Peminjaman{" "}
                <span className="font-mono font-medium">{loan.code}</span> akan
                dikembalikan dan statusnya berubah menjadi Dikembalikan.
              </p>
              <p className="text-gray-600">
                {returnPhotos.length} foto kondisi barang akan dikirim.
              </p>
            </div>
          ) : null
        }
      />

      <ConfirmDialog
        open={isCancelOpen}
        title="Batalkan pengajuan peminjaman?"
        confirmLabel="Ya, batalkan"
        variant="danger"
        loading={isCancelling}
        onConfirm={() => void handleCancel()}
        onCancel={() => {
          if (!isCancelling) setIsCancelOpen(false);
        }}
        message={
          loan ? (
            <div className="space-y-1.5">
              <p>
                Pengajuan{" "}
                <span className="font-mono font-medium">{loan.code}</span> akan
                dibatalkan dan statusnya berubah menjadi Dibatalkan.
              </p>
              <p className="text-gray-600">
                {loan.itemName} ({loan.unitCode})
              </p>
            </div>
          ) : null
        }
      />

      <ConfirmDialog
        open={isRejectOpen}
        title="Tolak pengajuan peminjaman?"
        confirmLabel="Ya, tolak"
        variant="danger"
        loading={isRejecting}
        confirmDisabled={rejectionReason.trim() === ""}
        onConfirm={() => void handleReject()}
        onCancel={closeRejectDialog}
        message={
          loan ? (
            <div className="space-y-3">
              <p>
                Pengajuan{" "}
                <span className="font-mono font-medium">{loan.code}</span> oleh{" "}
                {loan.user.username} akan ditolak.
              </p>

              <div>
                <p className="mb-1.5 text-xs font-medium text-gray-700">
                  Pilih alasan cepat
                </p>
                <div className="flex flex-wrap gap-2">
                  {LOAN_REJECTION_REASON_OPTIONS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      disabled={isRejecting}
                      onClick={() => {
                        setRejectionReason(option);
                        setRejectionReasonError("");
                      }}
                      className={`rounded-full border px-3 py-1.5 text-xs transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none disabled:cursor-not-allowed ${
                        rejectionReason === option
                          ? "border-red-300 bg-red-50 text-red-700"
                          : "border-gray-300 bg-white text-gray-700 hover:border-red-300 hover:bg-red-50"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <Textarea
                id="loan-rejection-reason"
                label="Alasan penolakan"
                value={rejectionReason}
                onChange={(event) => {
                  setRejectionReason(event.target.value);
                  if (rejectionReasonError) setRejectionReasonError("");
                }}
                error={rejectionReasonError}
                maxLength={255}
                rows={3}
                placeholder="Tulis alasan penolakan..."
                disabled={isRejecting}
                required
              />
            </div>
          ) : null
        }
      />
    </>
  );
}
