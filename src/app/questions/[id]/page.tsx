import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findQuestion, questions } from "@/lib/questions";
import { Practice } from "./practice";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => questions.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findQuestion((await params).id)?.title };
}

export default async function QuestionPage({ params }: Props) {
  const question = findQuestion((await params).id);
  if (!question) notFound();
  const next = questions[questions.indexOf(question) + 1];
  return <Practice key={question.id} question={question} nextId={next?.id} />;
}
