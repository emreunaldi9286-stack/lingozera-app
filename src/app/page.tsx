"use client";

import React from "react";
import { AppShell } from "@/components/AppShell";
import { BreezeDictionaryModal } from "@/components/BreezeDictionaryCard";
import { VitrinExplorer } from "@/components/VitrinExplorer";
import { useLingo } from "@/context/LingoContext";
import {
  Screen1Welcome,
  Screen2Dashboard,
} from "@/components/screens/WelcomeAndDashboard";
import {
  Screen3StudioStep1,
  Screen4StudioStep2,
  Screen5StudioStep3,
  Screen6StudioStep4,
} from "@/components/screens/BookStudioScreens";
import {
  Screen7InteractiveReader,
  Screen8AudioOnlyMode,
  Screen9DictionaryShowcase,
} from "@/components/screens/ReaderAndAudioScreens";
import {
  Screen10VocabularyCenter,
  Screen11GrammarAcademy,
} from "@/components/screens/AcademyScreens";
import {
  Screen12LibraryAndUpload,
  Screen13ProfileAndAdmin,
} from "@/components/screens/LibraryAndProfileScreens";

export default function HomePage() {
  const { activeScreen } = useLingo();

  const renderActiveScreen = () => {
    switch (activeScreen) {
      case 1:
        return <Screen1Welcome />;
      case 2:
        return <Screen2Dashboard />;
      case 3:
        return <Screen3StudioStep1 />;
      case 4:
        return <Screen4StudioStep2 />;
      case 5:
        return <Screen5StudioStep3 />;
      case 6:
        return <Screen6StudioStep4 />;
      case 7:
        return <Screen7InteractiveReader />;
      case 8:
        return <Screen8AudioOnlyMode />;
      case 9:
        return <Screen9DictionaryShowcase />;
      case 10:
        return <Screen10VocabularyCenter />;
      case 11:
        return <Screen11GrammarAcademy />;
      case 12:
        return <Screen12LibraryAndUpload />;
      case 13:
        return <Screen13ProfileAndAdmin />;
      default:
        return <Screen2Dashboard />;
    }
  };

  return (
    <AppShell>
      {renderActiveScreen()}
      <BreezeDictionaryModal />
      <VitrinExplorer />
    </AppShell>
  );
}
