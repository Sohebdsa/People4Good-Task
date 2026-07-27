import { Link } from "react-router-dom";

function PageNotFound() {
  return (
    <div className="page-center">
      <div className="page-not-found">
        <h1>404</h1>
        <p>This page doesn't exist.</p>
        <Link to="/" className="btn btn-primary" style={{ width: "auto", display: "inline-flex" }}>
          Go home
        </Link>
      </div>
    </div>
  );
}

export default PageNotFound;
