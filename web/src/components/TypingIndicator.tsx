interface TypingIndicatorProps {
  botName: string;
  botColor: string;
}

export function TypingIndicator(props: TypingIndicatorProps) {
  return (
    <div className="flex items-start gap-3 fade-in">
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 shadow-lg"
        style={{
          backgroundColor: `${props.botColor}25`,
          color: props.botColor,
          boxShadow: `0 0 15px ${props.botColor}30`,
        }}
      >
        {props.botName[0].toUpperCase()}
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="font-semibold text-sm text-gray-200">{props.botName}</span>
          <span className="text-xs text-gray-500">is typing</span>
        </div>
        <div className="flex gap-1.5 px-4 py-2">
          <span
            className="typing-dot w-2 h-2 rounded-full"
            style={{ backgroundColor: props.botColor }}
          />
          <span
            className="typing-dot w-2 h-2 rounded-full"
            style={{ backgroundColor: props.botColor }}
          />
          <span
            className="typing-dot w-2 h-2 rounded-full"
            style={{ backgroundColor: props.botColor }}
          />
        </div>
      </div>
    </div>
  );
}

