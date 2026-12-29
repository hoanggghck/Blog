import { useRef } from "react";
import { Trash, Upload } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** The limit of the backend, which cannot answer when a file is much larger. */
const MAX_THUMBNAIL_SIZE = 5 * 1024 * 1024;

interface ThumbnailInputProps {
  value?: File | null;
  onChange: (file: File | null) => void;
}

export function ThumbnailInput({ value, onChange }: ThumbnailInputProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="border-2 border-dashed rounded-md p-4 text-gray-500 relative">
      {!value ? (
        <div
          className="flex flex-col items-center justify-center text-center cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="h-6 w-6 mb-2" />
          <p>Tải lên ảnh bìa cho bài viết của bạn.</p>
          <Button
            variant="outline"
            className="mt-3 cursor-pointer"
            type="button"
          >
            Chọn hình
          </Button>
          <Input
            type="file"
            className="hidden"
            ref={fileInputRef}
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => {
              const file = e.target.files?.[0] || null;
              if (file && file.size > MAX_THUMBNAIL_SIZE) {
                e.target.value = "";
                toast.error("Ảnh bìa tối đa 5MB");
                return;
              }
              onChange(file);
            }}
          />
        </div>
      ) : (
        <div className="flex flex-col items-center">
          <Button
            type="button"
            variant="destructive"
            size="sm"
            className="absolute top-2 right-2 cursor-pointer"
            aria-label="Xóa ảnh bìa"
            onClick={() => onChange(null)}
          >
            <Trash className="h-4 w-4" />
          </Button>
          <img
            src={URL.createObjectURL(value)}
            alt="Preview"
            className="w-48 rounded"
          />
        </div>
      )}
    </div>
  );
}
