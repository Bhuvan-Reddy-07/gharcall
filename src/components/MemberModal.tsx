"use client";

import { useState } from "react";
import { Trash2, X } from "lucide-react";
import { INDIAN_LANGUAGES } from "@/lib/languages";
import type { FamilyMember } from "@/lib/types";

const ACCENT_COLORS = ["#C8552E", "#D98A1F", "#2F6F5E", "#5B5F97", "#A44A68", "#3B6E8C"];

export function MemberModal({
  open,
  onClose,
  onSave,
  editingMember,
  onUpdate,
  onDelete,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (member: Omit<FamilyMember, "id" | "initials">) => void;
  editingMember?: FamilyMember | null;
  onUpdate?: (member: FamilyMember) => void;
  onDelete?: (memberId: string) => void;
}) {
  const [name, setName] = useState(editingMember?.name ?? "");
  const [relation, setRelation] = useState(editingMember?.relation ?? "Mother");
  const [city, setCity] = useState(editingMember?.city ?? "");
  const [language, setLanguage] = useState(editingMember?.language ?? "te-IN");
  const [phone, setPhone] = useState(editingMember?.phone ?? "");
  const [cadence, setCadence] = useState(editingMember?.targetCadenceDays ?? 3);
  const [accentHex, setAccentHex] = useState(editingMember?.accentHex ?? ACCENT_COLORS[0]);
  const [notes, setNotes] = useState(editingMember?.notes ?? "");

  if (!open) return null;

  const isEdit = Boolean(editingMember && onUpdate);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (isEdit && editingMember && onUpdate) {
      onUpdate({
        ...editingMember,
        name: name.trim(),
        relation: relation.trim() || "Family",
        city: city.trim() || "Home",
        language,
        phone: phone.trim(),
        accentHex,
        targetCadenceDays: Math.max(1, Math.min(30, cadence)),
        notes: notes.trim(),
      });
    } else {
      onSave({
        name: name.trim(),
        relation: relation.trim() || "Family",
        city: city.trim() || "Home",
        language,
        phone: phone.trim(),
        accentHex,
        targetCadenceDays: Math.max(1, Math.min(30, cadence)),
        lastCalledAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        notes: notes.trim(),
      });
    }
    setName("");
    setCity("");
    setPhone("");
    setNotes("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]">
      <div className="paper-card w-full max-w-md rounded-3xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-2xl font-semibold text-[#1f1916]">
            {isEdit ? `Edit ${editingMember?.name}` : "Add someone close"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-full flex items-center justify-center hover:bg-[#f2ebe0] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-medium text-[#5f534b]">
              Name
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nana, Amma, Didi..."
                className="mt-1 w-full rounded-xl border border-[#e6dac9] bg-[#faf6f0] px-3 py-2 text-sm text-[#1f1916] focus:outline-none focus:border-[#c8552e]"
              />
            </label>
            <label className="block text-xs font-medium text-[#5f534b]">
              Relation
              <input
                value={relation}
                onChange={(e) => setRelation(e.target.value)}
                placeholder="Grandfather"
                className="mt-1 w-full rounded-xl border border-[#e6dac9] bg-[#faf6f0] px-3 py-2 text-sm text-[#1f1916] focus:outline-none focus:border-[#c8552e]"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-medium text-[#5f534b]">
              Home Language
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#e6dac9] bg-[#faf6f0] px-3 py-2 text-sm text-[#1f1916] focus:outline-none focus:border-[#c8552e]"
              >
                {INDIAN_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label} ({l.nativeLabel})
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-medium text-[#5f534b]">
              City
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Hyderabad"
                className="mt-1 w-full rounded-xl border border-[#e6dac9] bg-[#faf6f0] px-3 py-2 text-sm text-[#1f1916] focus:outline-none focus:border-[#c8552e]"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-medium text-[#5f534b]">
              WhatsApp / Phone
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98..."
                className="mt-1 w-full rounded-xl border border-[#e6dac9] bg-[#faf6f0] px-3 py-2 text-sm text-[#1f1916] focus:outline-none focus:border-[#c8552e]"
              />
            </label>
            <label className="block text-xs font-medium text-[#5f534b]">
              Call every (days)
              <input
                type="number"
                min={1}
                max={30}
                value={cadence}
                onChange={(e) => setCadence(Number(e.target.value) || 3)}
                className="mt-1 w-full rounded-xl border border-[#e6dac9] bg-[#faf6f0] px-3 py-2 text-sm text-[#1f1916] focus:outline-none focus:border-[#c8552e]"
              />
            </label>
          </div>

          <div>
            <span className="block text-xs font-medium text-[#5f534b] mb-1.5">
              Circle Color
            </span>
            <div className="flex gap-2">
              {ACCENT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setAccentHex(c)}
                  className={`h-7 w-7 rounded-full cursor-pointer transition-transform ${
                    accentHex === c ? "scale-110 ring-2 ring-offset-2 ring-[#1f1916]" : ""
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <label className="block text-xs font-medium text-[#5f534b]">
            Best time to call / note
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Free after evening chai at 7 PM"
              className="mt-1 w-full rounded-xl border border-[#e6dac9] bg-[#faf6f0] px-3 py-2 text-sm text-[#1f1916] focus:outline-none focus:border-[#c8552e]"
            />
          </label>

          <div className="flex items-center justify-between gap-2 pt-2">
            {isEdit && editingMember && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  onDelete(editingMember.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs font-medium text-[#9b3412] hover:bg-[#fceae4] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary rounded-full px-4 py-2 text-sm font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary rounded-full px-5 py-2 text-sm font-semibold cursor-pointer"
              >
                {isEdit ? "Save Changes" : "Add to Circle"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
