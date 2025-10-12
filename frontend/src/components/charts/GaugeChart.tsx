interface GaugeChartProps {
  value: number;
  max?: number;
  title: string;
  unit?: string;
  isEmission?: boolean;
}

export const GaugeChart = ({ 
  value, 
  max = 100, 
  title, 
  unit = "%",
  isEmission = false 
}: GaugeChartProps) => {
  const percentage = (value / max) * 100;
  const rotation = (percentage / 100) * 180 - 90;
  
  const color = isEmission 
    ? value > 50 ? "stroke-emission" : "stroke-primary"
    : "stroke-primary";

  return (
    <div className="flex flex-col items-center gap-4 p-6 glass-card rounded-xl">
      <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
      
      <div className="relative w-48 h-24">
        <svg viewBox="0 0 200 100" className="w-full h-full">
          {/* Background arc */}
          <path
            d="M 20 80 A 80 80 0 0 1 180 80"
            fill="none"
            stroke="currentColor"
            strokeWidth="12"
            className="text-muted opacity-20"
            strokeLinecap="round"
          />
          
          {/* Progress arc */}
          <path
            d="M 20 80 A 80 80 0 0 1 180 80"
            fill="none"
            strokeWidth="12"
            className={color}
            strokeLinecap="round"
            strokeDasharray={`${percentage * 2.51} 251.2`}
            style={{ transition: "stroke-dasharray 1s ease-out" }}
          />
          
          {/* Needle */}
          <line
            x1="100"
            y1="80"
            x2="100"
            y2="20"
            stroke="currentColor"
            strokeWidth="2"
            className="text-foreground"
            style={{
              transformOrigin: "100px 80px",
              transform: `rotate(${rotation}deg)`,
              transition: "transform 1s ease-out",
            }}
          />
          
          {/* Center dot */}
          <circle cx="100" cy="80" r="4" className="fill-foreground" />
        </svg>
        
        {/* Value display */}
        <div className="absolute bottom-0 left-0 right-0 text-center">
          <span className={`text-3xl font-bold ${isEmission ? 'text-emission' : 'text-primary'}`}>
            {value.toFixed(1)}
          </span>
          <span className="text-sm text-muted-foreground ml-1">{unit}</span>
        </div>
      </div>
      
      {/* Scale markers */}
      <div className="flex justify-between w-48 text-xs text-muted-foreground">
        <span>0</span>
        <span>{max / 2}</span>
        <span>{max}</span>
      </div>
    </div>
  );
};
