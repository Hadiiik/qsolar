"use client";
import { useMemo } from "react";
import { BatteryFull, Lightning, SolarPanel } from "@phosphor-icons/react";
import {
  ComponentSettings,
  Device,
  SystemSettings,
  estimatePVPower,
  recommendPanelPower,
  recommendSystemVoltage,
} from "@/lib/designer";
import {
  Card,
  Field,
  Input,
  PrimaryButton,
  SecondaryButton,
  SectionTitle,
  Segmented,
} from "./primitives";

type Lang = "ar" | "en";
interface Props {
  components: ComponentSettings;
  devices: Device[];
  system: SystemSettings;
  onChange: (c: ComponentSettings) => void;
  onCalculate: () => void;
  onBack: () => void;
  lang: Lang;
}

export function ComponentsStep({
  components,
  devices,
  system,
  onChange,
  onCalculate,
  onBack,
  lang,
}: Props) {
  const set = <K extends keyof ComponentSettings>(
    k: K,
    v: ComponentSettings[K],
  ) => onChange({ ...components, [k]: v });
  const estimatedPV = useMemo(
    () => estimatePVPower(devices, system),
    [devices, system],
  );
  const recPanel = recommendPanelPower(estimatedPV);
  const recVoltage = recommendSystemVoltage(estimatedPV);

  return (
    <div className="space-y-4">
      <Card>
        <SectionTitle
          icon={
            <SolarPanel
              size={16}
              weight="fill"
              className="text-qsolar-orange"
            />
          }
        >
          {lang === "ar" ? "الألواح الشمسية" : "Solar Panels"}
        </SectionTitle>
        <div className="space-y-3">
          <Field
            label={lang === "ar" ? "استطاعة اللوح (Wp)" : "Panel Power (Wp)"}
            hint={
              lang === "ar"
                ? `موصى به: ${recPanel} Wp`
                : `Recommended: ${recPanel} Wp`
            }
          >
            <Input
              type="number"
              inputMode="numeric"
              value={components.panelPower}
              onChange={(e) =>
                set("panelPower", parseFloat(e.target.value) || 0)
              }
            />
          </Field>
          <Field label={lang === "ar" ? "جهد اللوح (V)" : "Panel Voltage (V)"}>
            <Input
              type="number"
              inputMode="numeric"
              value={components.panelVoltage}
              onChange={(e) =>
                set("panelVoltage", parseFloat(e.target.value) || 0)
              }
            />
          </Field>
          <Field label={lang === "ar" ? "مساحة اللوح (م²)" : "Panel Area (m²)"}>
            <Input
              type="number"
              inputMode="decimal"
              step="0.1"
              value={components.panelArea}
              onChange={(e) =>
                set("panelArea", parseFloat(e.target.value) || 0)
              }
            />
          </Field>
        </div>
      </Card>

      <Card>
        <SectionTitle
          icon={
            <BatteryFull
              size={16}
              weight="fill"
              className="text-qsolar-orange"
            />
          }
        >
          {lang === "ar" ? "البطاريات" : "Batteries"}
        </SectionTitle>
        <div className="space-y-3">
          <Field
            label={
              lang === "ar" ? "سعة البطارية (Ah)" : "Battery Capacity (Ah)"
            }
          >
            <Input
              type="number"
              inputMode="numeric"
              value={components.batteryCapacity}
              onChange={(e) =>
                set("batteryCapacity", parseFloat(e.target.value) || 0)
              }
            />
          </Field>
          <Field
            label={lang === "ar" ? "جهد البطارية (V)" : "Battery Voltage (V)"}
          >
            <Input
              type="number"
              inputMode="numeric"
              value={components.batteryVoltage}
              onChange={(e) =>
                set("batteryVoltage", parseFloat(e.target.value) || 0)
              }
            />
          </Field>
        </div>
      </Card>

      <Card>
        <SectionTitle
          icon={
            <Lightning size={16} weight="fill" className="text-qsolar-orange" />
          }
        >
          {lang === "ar" ? "جهد النظام" : "System Voltage"}
        </SectionTitle>
        <Segmented
          value={String(components.systemVoltage ?? "auto")}
          onChange={(v) =>
            set("systemVoltage", v === "auto" ? null : parseInt(v))
          }
          options={[
            { value: "12", label: "12V" },
            { value: "24", label: "24V" },
            { value: "48", label: "48V" },
            {
              value: "auto",
              label:
                lang === "ar"
                  ? `تلقائي (${recVoltage}V)`
                  : `Auto (${recVoltage}V)`,
            },
          ]}
        />
      </Card>

      <div className="flex gap-2">
        <SecondaryButton onClick={onBack} className="flex-1">
          {lang === "ar" ? "السابق" : "Back"}
        </SecondaryButton>
        <PrimaryButton onClick={onCalculate} className="flex-[2]">
          {lang === "ar" ? "احسب التجميعة" : "Calculate"}
        </PrimaryButton>
      </div>
    </div>
  );
}
