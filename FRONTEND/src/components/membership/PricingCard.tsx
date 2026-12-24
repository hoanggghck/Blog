import { Check } from "lucide-react";

import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface PricingCardProps {
  name: string;
  price: string;
  period?: string;
  features: string[];
  highlighted?: boolean;
  current?: boolean;
  onSelect: () => void;
}

export default function PricingCard({
  name,
  price,
  period,
  features,
  highlighted = false,
  current = false,
  onSelect,
}: PricingCardProps) {
  return (
    <Card
      className={`relative flex flex-col transition-all duration-200 ${
        highlighted
          ? "border-2 border-indigo-500 shadow-xl scale-105"
          : "border border-gray-200 shadow-sm"
      }`}
    >
      {highlighted && (
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
          <Badge className="bg-indigo-500 text-white px-3 py-1 text-xs font-semibold shadow">
            Phổ biến nhất
          </Badge>
        </div>
      )}

      <CardHeader className="pt-8 pb-4 text-center">
        <h3 className="text-lg font-bold text-gray-800">{name}</h3>
        <div className="mt-3">
          <span className="text-4xl font-extrabold text-gray-900">{price}</span>
          {period && (
            <span className="text-sm text-gray-500 ml-1">/{period}</span>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex-1 px-6">
        <ul className="space-y-3">
          {features.map((feat) => (
            <li key={feat} className="flex items-start gap-2 text-sm text-gray-600">
              <Check className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>
      </CardContent>

      <CardFooter className="px-6 pb-8 pt-4">
        <Button
          className={`w-full font-semibold ${
            highlighted
              ? "bg-indigo-500 hover:bg-indigo-600 text-white"
              : current
              ? "bg-gray-100 text-gray-400 cursor-default"
              : "bg-gray-800 hover:bg-gray-900 text-white"
          }`}
          disabled={current}
          onClick={onSelect}
        >
          {current ? "Gói hiện tại" : "Chọn gói"}
        </Button>
      </CardFooter>
    </Card>
  );
}
