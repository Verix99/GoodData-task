import React, { useCallback, forwardRef } from "react";
import cx from "classnames";
import "./Slider.css";
import { ISliderProps } from "./typings";

/**
 * @internal
 */
export const Slider = forwardRef<HTMLDivElement, ISliderProps>(function Slider(
  {
    min,
    max,
    step = 1,
    value,
    onChange,
    formatLabel = (v) => String(v),
    disabled = false,
  },
  ref,
) {
  const percentage = ((value - min) / (max - min)) * 100;
  const thumbOffset = 10 - (percentage * 20) / 100;

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange(Number(e.target.value));
    },
    [onChange],
  );

  return (
    <div
      ref={ref}
      className={cx("gd-slider", { "gd-slider--disabled": disabled })}
    >
      <input
        type="range"
        className="gd-slider__input"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={handleChange}
        style={{ "--fill-percent": `${percentage}%` } as React.CSSProperties}
      />

      <div className="gd-slider__labels">
        <span>{formatLabel(min)}</span>
        <span>{formatLabel(max)}</span>
      </div>

      <div
        className="gd-slider__current-value"
        style={{ left: `calc(${percentage}% + ${thumbOffset}px)` }}
      >
        {formatLabel(value)}
      </div>
    </div>
  );
});
