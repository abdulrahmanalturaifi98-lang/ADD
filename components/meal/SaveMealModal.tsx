"use client";

import { useMemo, useState } from "react";
import {
  Sunrise,
  Apple,
  UtensilsCrossed,
  Salad,
  Moon,
  Cookie,
  Dumbbell,
  CheckCircle2,
  NotebookPen,
} from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import clsx from "clsx";

const mealTypes = [
  { type: "فطور", icon: Sunrise, hint: "بداية اليوم" },
  { type: "وجبة منتصف الصباح", icon: Apple, hint: "بين الوجبات" },
  { type: "غداء", icon: UtensilsCrossed, hint: "الوجبة الرئيسية" },
  { type: "وجبة منتصف النهار", icon: Salad, hint: "وجبة خفيفة" },
  { type: "عشاء", icon: Moon, hint: "آخر وجبة رئيسية" },
  { type: "سناك", icon: Cookie, hint: "خفيفة وسريعة" },
  { type: "ما بعد التمرين", icon: Dumbbell, hint: "استرجاع بعد التمرين" },
];

const quickNotes = [
  "بعد التمرين",
  "وجبة سريعة",
  "وجبة منزلية",
  "وجبة خارج المنزل",
  "عالية البروتين",
  "خفيفة",
];

interface SaveMealModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (mealType: string, notes: string) => void;
  totalCalories: number;
  itemCount: number;
  loading?: boolean;
}

export default function SaveMealModal({
  isOpen,
  onClose,
  onSave,
  totalCalories,
  itemCount,
  loading = false,
}: SaveMealModalProps) {
  const [selectedType, setSelectedType] = useState("غداء");
  const [notes, setNotes] = useState("");

  const titleText = useMemo(() => {
    if (itemCount <= 0) return "لا توجد عناصر";
    if (itemCount === 1) return "عنصر واحد جاهز للحفظ";
    if (itemCount === 2) return "عنصران جاهزان للحفظ";
    return `${itemCount} عناصر جاهزة للحفظ`;
  }, [itemCount]);

  const handleSave = () => {
    onSave(selectedType, notes.trim());
    setNotes("");
  };

  const appendQuickNote = (value: string) => {
    const trimmed = notes.trim();

    if (!trimmed) {
      setNotes(value);
      return;
    }

    if (trimmed.includes(value)) return;

    setNotes(`${trimmed} - ${value}`);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="حفظ الوجبة">
      <div className="space-y-5">
        <div className="rounded-3xl border border-border bg-card p-4 shadow-soft">
          <div className="flex items-start justify-between gap-3">
            <div className="text-right">
              <p className="text-sm font-black text-text-primary">جاهز للحفظ</p>
              <p className="mt-1 text-xs text-muted">{titleText}</p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-primary/10 text-accent-primary">
              <CheckCircle2 size={22} />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-border bg-card-elevated p-4 text-center">
              <p className="text-xs text-muted">إجمالي السعرات</p>
              <p className="mt-1 text-3xl font-black text-accent-primary">
                {totalCalories}
              </p>
              <p className="text-xs text-muted-soft">سعرة حرارية</p>
            </div>

            <div className="rounded-2xl border border-border bg-card-elevated p-4 text-center">
              <p className="text-xs text-muted">عدد العناصر</p>
              <p className="mt-1 text-3xl font-black text-text-primary">
                {itemCount}
              </p>
              <p className="text-xs text-muted-soft">داخل هذه الوجبة</p>
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-surface px-4 py-3 text-right">
            <p className="text-xs leading-6 text-muted">
              نوع الوجبة يفيد في ترتيب السجل اليومي وتحليلاتك لاحقًا، لكنه لا يغيّر
              السعرات أو الماكروز نفسها.
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-right">
            <p className="text-sm font-black text-text-primary">نوع الوجبة</p>
            <p className="text-xs text-muted">
              اختر التصنيف الأنسب حتى يظهر تاريخك الغذائي بشكل أوضح
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {mealTypes.map((mt) => {
              const Icon = mt.icon;
              const active = selectedType === mt.type;

              return (
                <button
                  key={mt.type}
                  type="button"
                  onClick={() => setSelectedType(mt.type)}
                  className={clsx(
                    "rounded-2xl border px-3 py-3 text-right transition-all",
                    active
                      ? "border-accent-primary/30 bg-accent-primary/10 shadow-glow"
                      : "border-border bg-card-elevated"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={clsx(
                        "flex h-10 w-10 items-center justify-center rounded-xl",
                        active
                          ? "bg-accent-primary/15 text-accent-primary"
                          : "bg-surface text-muted"
                      )}
                    >
                      <Icon size={18} strokeWidth={2.2} />
                    </div>

                    <div className="min-w-0">
                      <p
                        className={clsx(
                          "text-sm font-bold",
                          active ? "text-accent-primary" : "text-text-primary"
                        )}
                      >
                        {mt.type}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {mt.hint}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="text-right">
              <p className="text-sm font-black text-text-primary">ملاحظات</p>
              <p className="text-xs text-muted">
                اختيارية، لكنها مفيدة في التتبع لاحقًا
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-muted">
              <NotebookPen size={18} />
            </div>
          </div>

          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="مثال: وجبة بعد التمرين أو كانت خارج المنزل"
            rows={3}
            className="w-full resize-none rounded-2xl border border-border bg-card-elevated px-4 py-3 text-sm text-text-primary outline-none transition placeholder:text-muted/50 focus:border-accent-primary/40"
          />

          <div className="flex flex-wrap gap-2">
            {quickNotes.map((note) => (
              <button
                key={note}
                type="button"
                onClick={() => appendQuickNote(note)}
                className="rounded-full border border-border bg-white px-3 py-1.5 text-xs font-semibold text-text-secondary transition hover:border-accent-primary/30 hover:text-accent-primary"
              >
                {note}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Button
            fullWidth
            size="lg"
            onClick={handleSave}
            loading={loading}
            disabled={itemCount <= 0}
          >
            حفظ كـ {selectedType}
          </Button>

          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-2xl border border-border bg-card-elevated px-4 py-3 text-sm font-semibold text-text-secondary transition hover:text-text-primary"
          >
            رجوع
          </button>
        </div>
      </div>
    </Modal>
  );
}