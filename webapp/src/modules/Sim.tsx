import { ModuleHeader, Panel, Section } from "../components/ui";
import { getModule } from "../lib/theme";
import { useLang } from "../lib/i18n";
import Workbench from "@lds/Workbench";
import { SimLangContext } from "@lds/lib/lang";
import { useStore } from "@lds/lib/store";
import AssemblyDeck from "../slides/AssemblyDeck";

// example cards link to lessons on this same page, not to the deployed site
useStore.setState({ archLabUrl: "" });

export default function Sim() {
  const mod = getModule("sim");
  const lang = useLang();
  const { t, ts } = lang;
  return (
    <div>
      <ModuleHeader mod={mod}>
        {t("A full circuit workbench: wire gates, flip-flops, buses and custom ICs together, watch the signals run, and build all the way up to a toy CPU that executes assembly.")}
      </ModuleHeader>
      <Section mod={mod} num="8.1" title={ts("Workbench")}>
        <SimLangContext.Provider value={lang}>
          <Workbench className="h-[calc(100dvh-5rem)] min-h-[560px] overflow-hidden rounded-xl border border-line" />
        </SimLangContext.Provider>
      </Section>
      <Section
        mod={mod}
        num="8.2"
        title={ts("Assembly presentation")}
        lead={t("The lecture deck on programming Mano's Basic Computer: machine language, the two-pass assembler, loops, arithmetic, subroutines and I/O. Use ← → to page, F for fullscreen — then try the CPU templates in the workbench above.")}
      >
        <Panel title={t("Assembly Language — Basic Computer (Mano, Ch. 6)")} bodyClassName="p-3 sm:p-4">
          <AssemblyDeck accent={mod.hex} />
        </Panel>
      </Section>
    </div>
  );
}
