import Spinner from "./Spinner.jsx";
import Button from "./Button.jsx";
import Brand from "../layout/Brand.jsx";
import { errorMessage, requestIdOf } from "../../api/errors.js";

export function FullScreenLoader({ label = "Loading" }) {
  return (
    <div className="splash" role="status" aria-live="polite">
      <Brand />
      <Spinner size={26} label={label} />
    </div>
  );
}

export function BootError({ error, onRetry }) {
  const reference = requestIdOf(error);
  return (
    <div className="splash">
      <div className="glass card splash__card">
        <h1 className="card__title">We can’t reach the server</h1>
        <p className="card__desc">
          {errorMessage(error, "Something went wrong while starting the app.")}
        </p>
        {reference && <p className="alert__ref">Reference: {reference}</p>}
        <Button onClick={onRetry} block>
          Try again
        </Button>
      </div>
    </div>
  );
}
