"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FundingType, fundingStepSchema, type FundingStepInput } from "@vittamhub/types";
import { Input, TagsInput, Textarea } from "@vittamhub/ui";
import { Controller, useForm } from "react-hook-form";

import { useAutosave } from "@/hooks/useAutosave";
import { FUNDING_TYPE_LABEL, labelFor } from "@/lib/startup-options";
import { useOnboardingStore } from "@/store/onboarding-store";

import { WizardNav } from "../WizardNav";
import { ChoiceChips, StepHeader } from "../fields";

const FUNDING_TYPE_OPTIONS = Object.values(FundingType).map((value) => ({ value, label: labelFor(FUNDING_TYPE_LABEL, value) }));

interface StepProps {
  defaultValues?: Partial<FundingStepInput>;
  onNext: () => void;
  onBack: () => void;
}

export function Step7Funding({ defaultValues, onNext, onBack }: StepProps) {
  const setSectionData = useOnboardingStore((s) => s.setSectionData);

  const { register, handleSubmit, control, watch, setValue } = useForm<FundingStepInput>({
    resolver: zodResolver(fundingStepSchema),
    defaultValues: { fundingTypes: [], previousInvestors: [], ...defaultValues },
  });

  const values = watch();
  useAutosave("funding", 7, values);

  const onSubmit = handleSubmit((data) => {
    setSectionData("funding", data);
    onNext();
  });

  const toggleFundingType = (type: FundingType) => {
    const current = values.fundingTypes ?? [];
    setValue("fundingTypes", current.includes(type) ? current.filter((t) => t !== type) : [...current, type]);
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-8">
      <StepHeader optional title="Funding" description="What you have raised before and what you are raising now. Share only what you are comfortable with." />

      <ChoiceChips label="Funding types" multiple options={FUNDING_TYPE_OPTIONS} value={values.fundingTypes} onChange={toggleFundingType} />

      <div className="grid gap-4 sm:grid-cols-3">
        <Input label="Current raise (₹)" type="number" {...register("currentRaiseAmount")} />
        <Input label="Funding goal (₹)" type="number" {...register("fundingGoalAmount")} />
        <Input label="Valuation (₹)" type="number" {...register("valuationAmount")} />
      </div>

      <Controller
        control={control}
        name="previousInvestors"
        render={({ field }) => <TagsInput label="Previous investors" value={field.value ?? []} onChange={field.onChange} />}
      />

      <Textarea label="Use of funds" rows={2} {...register("useOfFunds")} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Runway (months)" type="number" {...register("runwayMonths")} />
        <Input label="Monthly burn rate (₹)" type="number" {...register("monthlyBurnRateAmount")} />
      </div>

      <WizardNav onBack={onBack} onNext={onSubmit} backLabel="Back to review" nextLabel="Save and review" />
    </form>
  );
}
