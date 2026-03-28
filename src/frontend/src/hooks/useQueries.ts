import { useMutation } from "@tanstack/react-query";
import type { Message } from "../backend.d";
import { useActor } from "./useActor";

export function useAskQuestion() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({
      subject,
      messages,
    }: {
      subject: string;
      messages: Message[];
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.askQuestion(subject, messages);
    },
  });
}
