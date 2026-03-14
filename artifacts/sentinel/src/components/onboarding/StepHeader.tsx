interface StepHeaderProps {
  stepNumber: number;
  totalSteps: number;
  heading: string;
  description: string;
  label?: string;
  headingAs?: "h1" | "h2";
  headingClassName?: string;
  descriptionClassName?: string;
}

export function StepHeader({
  stepNumber,
  totalSteps,
  heading,
  description,
  label,
  headingAs: Heading = "h2",
  headingClassName = "text-xl font-semibold tracking-tight",
  descriptionClassName = "mt-2 text-sm text-muted-foreground leading-relaxed",
}: StepHeaderProps) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/60 mb-3">
        {label ?? `Step ${stepNumber} of ${totalSteps}`}
      </p>
      <Heading className={headingClassName}>{heading}</Heading>
      <p className={descriptionClassName}>{description}</p>
    </div>
  );
}
