import { useState } from "react";
import { Button } from "@gooddata/sdk-ui-kit";
import "@gooddata/sdk-ui-kit/styles/css/main.css";
import "./App.css";
import { ConnectionStringBuilder } from "./components/ConnectionModal/ConnectionStringBuilder";

function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="app-container">
      <Button
        value="Add New Connection"
        variant="primary"
        intent="action"
        onClick={() => setIsModalOpen(true)}
      />

      <ConnectionStringBuilder
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}

export default App;
