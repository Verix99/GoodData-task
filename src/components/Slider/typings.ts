/**
 * @internal
 */
export interface ISliderProps {
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  formatLabel?: (value: number) => string;
  disabled?: boolean;
}
