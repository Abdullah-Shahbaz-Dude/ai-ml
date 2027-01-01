"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { ANONYMOUS_CHAT_FREE_QUESTIONS } from "@/lib/ai/anonymousLimits";
import {
  readAnonymousQuestionCount,
  remainingAnonymousQuestions,
  saveAnonymousConversationSnapshot,
  subscribeAnonymousQuestionCount,
  writeAnonymousQuestionCount,
} from "@/lib/tutor/anonymousGateStorage";
import { useGeminiChat, type SendMessageOptions } from "@/lib/useGeminiChat";
import { useTutorSession } from "@/lib/useTutorSession";

function getServerQuestionCount() {
  return 0;
}

export function useTutorFreemium(initialContext: string = "", sessionEnabled = true) {
  const chat = useGeminiChat(initialContext);
  const session = useTutorSession(sessionEnabled);
  const questionsUsed = useSyncExternalStore(
    subscribeAnonymousQuestionCount,
    readAnonymousQuestionCount,
    getServerQuestionCount,
  );
  const [signInModalOpen, setSignInModalOpen] = useState(false);

  const remainingQuestions = remainingAnonymousQuestions(questionsUsed);
  const isAnonymous = session.isAnonymous;
  const wallActive =
    session.status === "anonymous" && questionsUsed >= ANONYMOUS_CHAT_FREE_QUESTIONS;
  const showCounter = isAnonymous && remainingQuestions > 0 && !chat.isLoading;
  const showInlineSignIn = wallActive && !chat.isLoading;
  const composerLocked = wallActive;
  const modalVisible = signInModalOpen && session.status !== "signed-in";

  const persistConversationForSignIn = useCallback(() => {
    saveAnonymousConversationSnapshot(chat.sessions, chat.currentSessionId);
  }, [chat.sessions, chat.currentSessionId]);

  const openSignInModal = useCallback(() => {
    persistConversationForSignIn();
    setSignInModalOpen(true);
  }, [persistConversationForSignIn]);

  const closeSignInModal = useCallback(() => {
    setSignInModalOpen(false);
  }, []);

  const sendTutorMessage = useCallback(
    async (userText: string, contextOverrideOrOptions?: string | SendMessageOptions) => {
      const options =
        typeof contextOverrideOrOptions === "string"
          ? undefined
          : contextOverrideOrOptions;
      if ((!userText.trim() && !options?.image) || chat.isLoading) return;

      if (
        session.status !== "signed-in" &&
        questionsUsed >= ANONYMOUS_CHAT_FREE_QUESTIONS
      ) {
        openSignInModal();
        return;
      }

      const enforceAnonymous = session.status !== "signed-in";
      const optimisticCount = enforceAnonymous
        ? Math.min(ANONYMOUS_CHAT_FREE_QUESTIONS, questionsUsed + 1)
        : questionsUsed;
      if (enforceAnonymous) {
        writeAnonymousQuestionCount(optimisticCount);
      }

      const result = await chat.sendMessage(userText, contextOverrideOrOptions);

      if (result?.quotaExceeded || result?.anonymousLimit) {
        writeAnonymousQuestionCount(ANONYMOUS_CHAT_FREE_QUESTIONS);
        openSignInModal();
        return;
      }

      if (!result?.ok && enforceAnonymous) {
        writeAnonymousQuestionCount(Math.max(0, optimisticCount - 1));
      }
    },
    [chat, openSignInModal, questionsUsed, session.status],
  );

  return useMemo(
    () => ({
      ...chat,
      sendMessage: sendTutorMessage,
      authStatus: session.status,
      isSignedIn: session.isSignedIn,
      isAnonymous,
      remainingQuestions,
      questionsUsed,
      showCounter,
      showInlineSignIn,
      composerLocked,
      signInModalOpen: modalVisible,
      openSignInModal,
      closeSignInModal,
      persistConversationForSignIn,
    }),
    [
      chat,
      closeSignInModal,
      composerLocked,
      isAnonymous,
      modalVisible,
      openSignInModal,
      persistConversationForSignIn,
      questionsUsed,
      remainingQuestions,
      sendTutorMessage,
      session.isSignedIn,
      session.status,
      showCounter,
      showInlineSignIn,
    ],
  );
}
