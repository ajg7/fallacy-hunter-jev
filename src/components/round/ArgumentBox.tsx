import type { FC } from "react";

interface ArgumentBoxProps {
  text: string;
}

const ArgumentBox: FC<ArgumentBoxProps> = ({ text }) => {
  return (
    <div data-testid="argument" className="rounded-md border p-4">
      {text}
    </div>
  );
};

export default ArgumentBox;
