import { Label, ProgressBar } from "@heroui/react";

export default function Loading() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center">
      <ProgressBar
        aria-label="Loading..."
        className="max-w-md"
        color="accent"
        isIndeterminate
        size="lg"
      >
        <Label>Loading...</Label>
        <ProgressBar.Track>
          <ProgressBar.Fill />
        </ProgressBar.Track>
      </ProgressBar>
    </div>
  );
}
