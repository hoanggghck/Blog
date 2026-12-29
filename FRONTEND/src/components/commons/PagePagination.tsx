import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
} from "@/components/ui/pagination";

interface PagePaginationProps {
  total: number;
  limit: number;
  currentPage: number;
  onChangePage: (page: number) => void;
}

export function PagePagination({ total, limit, currentPage, onChangePage }: PagePaginationProps) {
  const totalPages = Math.ceil(total / limit);

  if (totalPages <= 1) return null;

  const handlePrev = () => {
    if (currentPage > 1) onChangePage(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) onChangePage(currentPage + 1);
  };

  return (
    <Pagination className="mt-6">
      <PaginationContent className="gap-2">
        <PaginationItem>
          <Button
            variant="outline"
            disabled={currentPage === 1}
            aria-label="Trang trước"
            onClick={handlePrev}
            className="w-8 h-8 p-0 rounded-full cursor-pointer disabled:opacity-50"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </PaginationItem>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
          <PaginationItem key={page}>
            <Button
              variant={currentPage === page ? "default" : "outline"}
              onClick={() => onChangePage(page)}
              className={`w-8 h-8 p-0 rounded-full cursor-pointer ${
                currentPage === page ? "bg-purple-600 hover:bg-purple-700" : ""
              }`}
            >
              {page}
            </Button>
          </PaginationItem>
        ))}
        <PaginationItem>
          <Button
            variant="outline"
            disabled={currentPage === totalPages}
            aria-label="Trang sau"
            onClick={handleNext}
            className="w-8 h-8 p-0 rounded-full cursor-pointer disabled:opacity-50"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
