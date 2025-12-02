import { useSelector, useDispatch } from "react-redux";
import type { AppDispatch, RootState } from "./redux/store";
import { decrement, decrementByAmount, increment, incrementByAmount } from "./redux/counterSlice";
import { useState } from "react";

export default function Counter() {
  const count = useSelector((state: RootState) => state.counter.value);
  console.log("🚀 ~ Counter ~ count:", count)
  const dispatch = useDispatch<AppDispatch>();
  const [incrementAmount, setIncrementAmount] = useState(2);
  const [decrementAmount, setDecrementAmount] = useState(2);

  return (
    <div className="p-6 max-w-md mx-auto">
      <div>
        <button
          aria-label="Increment value"
          onClick={() => dispatch(increment())}
        >
          Increment
        </button>
        <span>{count}</span>
        <button
          aria-label="Decrement value"
          onClick={() => dispatch(decrement())}
        >
          Decrement
        </button>
        <br />
        <input
          aria-label="Set increment amount"
          type="number"
          value={incrementAmount}
          onChange={(e) => setIncrementAmount(Number(e.target.value))}
          className="border px-2 py-1 mx-2"
        />
        <button
          aria-label="Increase value with amount"
          onClick={() => dispatch(incrementByAmount(incrementAmount || 0))}
        >
          Increase value with amount
        </button>
        <br />
        <input
          aria-label="Set increment amount"
          type="number"
          value={decrementAmount}
          onChange={(e) => setDecrementAmount(Number(e.target.value))}
          className="border px-2 py-1 mx-2"
        />
        <button
          aria-label="Increase value with amount"
          onClick={() => dispatch(decrementByAmount(decrementAmount || 0))}
        >
          Decrease value with amount
        </button>
        <br />

      </div>
    </div>
  );
}
