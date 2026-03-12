import React from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  heading: string;
  subheading?: string;
}

export function PageHeader({ heading, subheading, className, ...props }: PageHeaderProps) {
  return (
    <div className={cn("flex flex-col gap-1", className)} {...props}>
      <h1 className="text-3xl font-semibold tracking-tight">{heading}</h1>
      {subheading && (
        <p className="text-muted-foreground text-lg">{subheading}</p>
      )}
    </div>
  );
}
