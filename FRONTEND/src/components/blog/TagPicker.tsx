import type { TagType } from "@/types";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface TagPickerProps {
  tags: TagType[];
  /** Ids of the chosen tags. */
  value: number[];
  onChange: (value: number[]) => void;
}

export function TagPicker({ tags, value, onChange }: TagPickerProps) {
  return (
    <>
      <Select
        onValueChange={(tagId) =>
          onChange([...value, Number(tagId)])
        }
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Chọn thẻ" />
        </SelectTrigger>
        <SelectContent>
          {tags
            .filter((tag) => !value.includes(tag.id))
            .map((tag) => (
              <SelectItem key={tag.id} value={tag.id.toString()}>
                {tag.name}
              </SelectItem>
            ))}
        </SelectContent>
      </Select>
      <div className="flex flex-wrap gap-2 mt-2">
        {value.map((tagId) => {
          const tag = tags.find((t) => t.id === tagId);
          if (!tag) return null;
          return (
            <span
              key={tagId}
              className="px-2 py-1 text-sm rounded-full bg-gray-200 flex items-center gap-1"
            >
              #{tag.name}
              <button
                type="button"
                onClick={() => onChange(value.filter((id) => id !== tagId))}
              >
                &times;
              </button>
            </span>
          );
        })}
      </div>
    </>
  );
}
