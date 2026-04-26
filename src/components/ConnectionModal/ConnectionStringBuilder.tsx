import React, { useState, useEffect, useMemo } from "react";
import {
  Dialog,
  Button,
  Input,
  Dropdown,
  DropdownButton,
  SingleSelectListItem,
  DropdownList,
  Checkbox,
  BubbleHoverTrigger,
  Bubble,
} from "@gooddata/sdk-ui-kit";
import { Slider } from "../Slider/Slider";

import "@gooddata/sdk-ui-kit/styles/css/main.css";
import "./ConnectionStringBuilder.css";

type DatabaseType = "PostgreSQL" | "Snowflake" | "Redshift";

interface ConnectionFormData {
  databaseType: DatabaseType;
  host: string;
  port: string;
  username: string;
  password: string;
  databaseName: string;
  useSSL: boolean;
  timeout: number;
}

interface ConnectionStringBuilderProps {
  isOpen: boolean;
  onClose: () => void;
}

const DEFAULT_PORTS: Record<DatabaseType, number> = {
  PostgreSQL: 5432,
  Snowflake: 443,
  Redshift: 5439,
};

const DATABASE_OPTIONS = [
  { label: "PostgreSQL", value: "PostgreSQL" },
  { label: "Snowflake", value: "Snowflake" },
  { label: "Redshift", value: "Redshift" },
];
const INITIAL_FORM_DATA: ConnectionFormData = {
  databaseType: "PostgreSQL",
  host: "",
  port: String(DEFAULT_PORTS.PostgreSQL),
  username: "",
  password: "",
  databaseName: "",
  useSSL: false,
  timeout: 30,
};

export const ConnectionStringBuilder: React.FC<
  ConnectionStringBuilderProps
> = ({ isOpen, onClose }) => {
  const [formData, setFormData] =
    useState<ConnectionFormData>(INITIAL_FORM_DATA);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isFormValid, setIsFormValid] = useState(false);

  const validatePort = (portValue: string): boolean => {
    if (!portValue) return false;
    const portNum = parseInt(portValue, 10);
    return !isNaN(portNum) && portNum >= 1 && portNum <= 65535;
  };

  useEffect(() => {
    const newErrors: Record<string, string> = {};

    if (!formData.host.trim()) newErrors.host = "Host is required";
    if (!formData.username.trim()) newErrors.username = "Username is required";
    if (!validatePort(formData.port)) newErrors.port = "Port must be 1 - 65535";

    setErrors(newErrors);
    setIsFormValid(
      Object.keys(newErrors).length === 0 &&
        formData.host.trim() !== "" &&
        formData.username.trim() !== "",
    );
  }, [formData]);

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const connectionString = useMemo((): string => {
    const {
      databaseType,
      host,
      port,
      username,
      password,
      databaseName,
      useSSL,
    } = formData;

    let protocol = databaseType.toLowerCase();
    if (databaseType === "Redshift") protocol = "postgresql";
    if (databaseType === "Snowflake") protocol = "snowflake";

    const userPart = password ? `${username}:****` : username;
    const dbPart = databaseName ? `/${databaseName}` : "";
    const sslPart = useSSL ? "?ssl=true" : "";

    return `${protocol}://${userPart}@${host}:${port}${dbPart}${sslPart}`;
  }, [formData]);

  const handleDatabaseTypeChange = (selectedType: DatabaseType) => {
    setFormData((prev) => ({
      ...prev,
      databaseType: selectedType,
      port: String(DEFAULT_PORTS[selectedType]),
    }));
  };

  const handleInputChange = (
    field: keyof ConnectionFormData,
    value: string | number,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleCheckboxChange = () => {
    setFormData((prev) => ({
      ...prev,
      useSSL: !prev.useSSL,
    }));
  };

  const handleSave = () => {
    console.log("Saved Data:", formData);
    handleClose();
  };

  const handleClose = () => {
    setFormData(INITIAL_FORM_DATA);
    setTouched({});
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <Dialog
      onClose={handleClose}
      displayCloseButton
      className="connection-string-builder-dialog"
    >
      <div className="dialog-header">
        <div>Add New Connection</div>
      </div>

      <div className="dialog-content">
        <div className="form-section">
          <label className="form-label">DATABASE TYPE</label>
          <Dropdown
            renderButton={({ isOpen, toggleDropdown }) => (
              <DropdownButton
                value={formData.databaseType}
                isOpen={isOpen}
                onClick={toggleDropdown}
                isFullWidth
              />
            )}
            renderBody={({ closeDropdown }) => (
              <DropdownList
                width={432}
                items={DATABASE_OPTIONS}
                renderItem={({ item }) => (
                  <SingleSelectListItem
                    key={item.value}
                    title={item.label}
                    isSelected={formData.databaseType === item.value}
                    onClick={() => {
                      handleDatabaseTypeChange(item.value as DatabaseType);
                      closeDropdown();
                    }}
                  />
                )}
              />
            )}
          />
        </div>

        <div className="form-section">
          <label className="form-label">
            HOST ADDRESS
            <BubbleHoverTrigger>
              <span className="tooltip-icon">?</span>
              <Bubble alignPoints={[{ align: "cr cl" }]}>
                Enter the IP address or domain name of the server
              </Bubble>
            </BubbleHoverTrigger>
          </label>
          <Input
            value={formData.host}
            onChange={(val) =>
              handleInputChange("host", String(val).replace(/\s/g, ""))
            }
            onBlur={() => handleBlur("host")}
            placeholder="db.example.com"
            hasError={touched.host && !!errors.host}
          />
          {touched.host && errors.host && (
            <span className="field-error">{errors.host}</span>
          )}
        </div>

        <div className="form-section port-section">
          <label className="form-label">PORT</label>
          <Input
            value={formData.port}
            onChange={(val) =>
              handleInputChange("port", String(val).replace(/\s/g, ""))
            }
            onBlur={() => handleBlur("port")}
            placeholder="5432"
            hasError={touched.port && !!errors.port}
            type="number"
            onKeyDown={(e: React.KeyboardEvent<Element>) => {
              if (["e", "E", "+", "-", "."].includes(e.key)) {
                e.preventDefault();
              }
            }}
          />
          {touched.port && errors.port && (
            <span className="field-error">{errors.port}</span>
          )}
        </div>
        <div className="form-section authentication-section">
          <div className="section-title">AUTHENTICATION</div>

          <div className="form-subsection">
            <label className="form-label">USERNAME</label>
            <Input
              value={formData.username}
              onChange={(val) =>
                handleInputChange("username", String(val).replace(/\s/g, ""))
              }
              onBlur={() => handleBlur("username")}
              placeholder="admin_user"
              hasError={touched.username && !!errors.username}
            />
            {touched.username && errors.username && (
              <span className="field-error">{errors.username}</span>
            )}
          </div>

          <div className="form-subsection">
            <label className="form-label">PASSWORD</label>
            <Input
              value={formData.password}
              onChange={(val) => handleInputChange("password", String(val))}
              placeholder="•••••••••••••"
              type="password"
            />
          </div>
        </div>

        <div className="form-section">
          <label className="form-label">DATABASE NAME</label>
          <Input
            value={formData.databaseName}
            onChange={(val) =>
              handleInputChange("databaseName", String(val).replace(/\s/g, ""))
            }
            placeholder="analytics_db"
          />
        </div>

        <div className="form-section checkbox-section">
          <Checkbox
            value={formData.useSSL}
            onChange={handleCheckboxChange}
            text="Use SSL Mode"
          />
        </div>
        <div className="form-section">
          <label className="form-label">CONNECTION TIMEOUT (BONUS)</label>
          <div className="slider-container">
            <Slider
              min={0}
              max={120}
              value={formData.timeout}
              onChange={(val) => handleInputChange("timeout", val)}
              formatLabel={(v) => `${v}s`}
            />
          </div>
        </div>
        <div className="form-section preview-section">
          <label className="form-label">LIVE PREVIEW</label>
          <div className="live-preview-box">{connectionString}</div>
        </div>
      </div>

      <div className="dialog-footer">
        <Button value="Cancel" variant="secondary" onClick={handleClose} />

        <Button
          value="Save"
          variant="primary"
          intent="action"
          disabled={!isFormValid}
          onClick={handleSave}
        />
      </div>
    </Dialog>
  );
};
