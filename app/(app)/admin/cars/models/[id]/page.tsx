"use client";

import { useParams } from "next/navigation";
import { ModelForm } from "@/components/cars/model-form";

export default function EditCarModelPage() {
  const { id } = useParams<{ id: string }>();
  return <ModelForm key={id} id={id} />;
}
