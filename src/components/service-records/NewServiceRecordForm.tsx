"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Plus, Trash2, Upload, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { serviceRecordSchema, type ServiceRecordInput } from "@/lib/validations";
import { SERVICE_TYPE_LABELS } from "@/lib/utils";
import type { Vehicle } from "@/types";

interface Props {
  vehicle: Vehicle;
  workshopId: string;
  workshopName: string;
  userId: string;
}

export function NewServiceRecordForm({ vehicle, workshopId, workshopName, userId }: Props) {
  const router = useRouter();
  const supabase = createClient();
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [photos, setPhotos] = useState<{ file: File; type: "photo_before" | "photo_after"; preview: string }[]>([]);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<ServiceRecordInput>({
    resolver: zodResolver(serviceRecordSchema),
    defaultValues: {
      vehicle_id: vehicle.id,
      workshop_id: workshopId,
      service_type: "other",
      mileage: vehicle.current_mileage ?? 0,
      parts_replaced: [],
      labour_items: [],
      visibility: "public",
      serviced_at: new Date().toISOString(),
    },
  });

  const { fields: parts, append: addPart, remove: removePart } = useFieldArray({ control, name: "parts_replaced" });
  const { fields: labour, append: addLabour, remove: removeLabour } = useFieldArray({ control, name: "labour_items" });

  function addPhoto(e: React.ChangeEvent<HTMLInputElement>, type: "photo_before" | "photo_after") {
    const files = Array.from(e.target.files ?? []);
    const newPhotos = files.map((file) => ({
      file,
      type,
      preview: URL.createObjectURL(file),
    }));
    setPhotos((prev) => [...prev, ...newPhotos]);
  }

  async function onSubmit(data: ServiceRecordInput) {
    // Create service record
    const { data: record, error } = await supabase
      .from("service_records")
      .insert({
        ...data,
        created_by: userId,
      })
      .select()
      .single();

    if (error || !record) {
      toast.error("Chyba pri ukladaní záznamu");
      return;
    }

    // Upload photos
    if (photos.length > 0) {
      setUploadingPhotos(true);
      for (const photo of photos) {
        const ext = photo.file.name.split(".").pop();
        const path = `${workshopId}/${record.id}/${Date.now()}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from("service-photos")
          .upload(path, photo.file);

        if (!uploadError) {
          await supabase.from("service_media").insert({
            service_record_id: record.id,
            uploaded_by: userId,
            media_type: photo.type,
            storage_path: path,
            file_name: photo.file.name,
            file_size: photo.file.size,
            mime_type: photo.file.type,
          });
        }
      }
      setUploadingPhotos(false);
    }

    // Update vehicle mileage if higher
    if (data.mileage > (vehicle.current_mileage ?? 0)) {
      await supabase
        .from("vehicles")
        .update({ current_mileage: data.mileage })
        .eq("id", vehicle.id);
    }

    toast.success("Servisný záznam uložený");
    router.push(`/vehicles/${vehicle.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Service type + title */}
      <div className="rounded-xl border border-border bg-card p-5 space-y-4">
        <h2 className="font-semibold">Základné informácie</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Typ servisu</label>
            <select
              {...register("service_type")}
              className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {Object.entries(SERVICE_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Stav tachometra (km)</label>
            <input
              {...register("mileage", { valueAsNumber: true })}
              type="number"
              placeholder="napr. 125000"
              className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            {errors.mileage && <p className="text-destructive text-xs mt-1">{errors.mileage.message}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Názov / popis práce</label>
          <input
            {...register("title")}
            type="text"
            placeholder="napr. Výmena oleja a filtrov"
            className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          {errors.title && <p className="text-destructive text-xs mt-1">{errors.title.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Podrobný popis</label>
          <textarea
            {...register("description")}
            rows={3}
            placeholder="Detailný popis vykonaných prác..."
            className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Dátum servisu</label>
            <input
              {...register("serviced_at")}
              type="datetime-local"
              className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Viditeľnosť</label>
            <select
              {...register("visibility")}
              className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="public">Verejné</option>
              <option value="owner_only">Len majiteľ</option>
              <option value="workshop_only">Len servis</option>
            </select>
          </div>
        </div>
      </div>

      {/* Parts replaced */}
      <div className="rounded-xl border border-border bg-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Vymenené diely</h2>
          <button
            type="button"
            onClick={() => addPart({ name: "", quantity: 1 })}
            className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
          >
            <Plus className="size-3.5" />
            Pridať diel
          </button>
        </div>
        {parts.map((field, i) => (
          <div key={field.id} className="flex gap-2 items-start">
            <input
              {...register(`parts_replaced.${i}.name`)}
              placeholder="Názov dielu"
              className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <input
              {...register(`parts_replaced.${i}.quantity`, { valueAsNumber: true })}
              type="number"
              min="1"
              placeholder="Ks"
              className="w-16 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <button type="button" onClick={() => removePart(i)} className="text-muted-foreground hover:text-destructive mt-2">
              <Trash2 className="size-4" />
            </button>
          </div>
        ))}
        {parts.length === 0 && (
          <p className="text-sm text-muted-foreground">Žiadne vymenené diely</p>
        )}
      </div>

      {/* Photos */}
      <div className="rounded-xl border border-border bg-card p-5 space-y-4">
        <h2 className="font-semibold">Fotky</h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            { type: "photo_before" as const, label: "Pred servisom" },
            { type: "photo_after" as const, label: "Po servise" },
          ].map(({ type, label }) => (
            <label
              key={type}
              className="relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border p-4 cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-all"
            >
              <Upload className="size-6 text-muted-foreground mb-2" />
              <span className="text-xs font-medium">{label}</span>
              <span className="text-xs text-muted-foreground mt-0.5">
                {photos.filter(p => p.type === type).length} foto
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                onChange={(e) => addPhoto(e, type)}
              />
            </label>
          ))}
        </div>
        {photos.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {photos.map((p, i) => (
              <div key={i} className="relative">
                <img src={p.preview} alt="" className="size-16 rounded-lg object-cover" />
                <button
                  type="button"
                  onClick={() => setPhotos(prev => prev.filter((_, idx) => idx !== i))}
                  className="absolute -top-1 -right-1 size-5 rounded-full bg-destructive text-white flex items-center justify-center"
                >
                  <Trash2 className="size-2.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Submit */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex-1 rounded-xl border border-border py-3 text-sm font-medium hover:bg-muted transition-colors"
        >
          Zrušiť
        </button>
        <button
          type="submit"
          disabled={isSubmitting || uploadingPhotos}
          className="flex-1 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
        >
          {(isSubmitting || uploadingPhotos) && <Loader2 className="size-4 animate-spin" />}
          {isSubmitting ? "Ukladám..." : uploadingPhotos ? "Nahrávam fotky..." : "Uložiť záznam"}
        </button>
      </div>
    </form>
  );
}
