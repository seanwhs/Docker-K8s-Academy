import { Card, Button } from "../components/ui.js";

export default function NotFound() {
  return (
    <Card className="mx-auto max-w-lg text-center">
      <p className="font-mono text-5xl font-bold text-flame">404</p>
      <h1 className="mt-2 font-heading text-2xl font-bold">This pod is Pending - permanently.</h1>
      <p className="mt-2 text-sm text-muted">
        The route you requested does not exist in this cluster. The Events say: no such route.
      </p>
      <Button onClick={() => (window.location.href = "./")}>Back to the home node</Button>
    </Card>
  );
}
