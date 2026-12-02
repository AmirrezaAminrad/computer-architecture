import { ModuleHeader, Section } from "../components/ui";
import { getModule } from "../lib/theme";
import { useLang } from "../lib/i18n";
import { AsyncTransfer } from "./io/AsyncTransfer";
import { BusArbitration } from "./io/BusArbitration";
import { IoAddressing } from "./io/IoAddressing";
import { Iop } from "./io/Iop";
import { LinkProtocols } from "./io/LinkProtocols";
import { ManoIo } from "./io/ManoIo";
import { PriorityInterrupt } from "./io/PriorityInterrupt";
import { SerialFrame } from "./io/SerialFrame";
import { TransferModes } from "./io/TransferModes";

// Module 06 · Input / Output.
export default function Io() {
  const mod = getModule("io");
  const { t, ts } = useLang();
  return (
    <div>
      <ModuleHeader mod={mod}>
        {t("A CPU is only useful if data can reach it. This module follows a byte from a device to memory: how I/O is addressed, how two clocks agree on a transfer, how serial lines frame bits, and how interrupts and DMA free the CPU from waiting.")}
      </ModuleHeader>

      <Section
        mod={mod}
        num="6.1"
        title={ts("I/O interface and addressing")}
        lead={t("Devices do not sit on the bus directly: each one hides behind an interface with a few registers. The CPU reaches those registers either through the memory address space or through a separate I/O space.")}
      >
        <IoAddressing />
      </Section>

      <Section
        mod={mod}
        num="6.2"
        title={ts("Asynchronous data transfer")}
        lead={t("A device and the CPU run on different clocks, so neither can assume when the other is ready. Control signals carry the timing instead: a single strobe, or a two-wire handshake where every step is answered.")}
      >
        <AsyncTransfer />
      </Section>
      <Section
        mod={mod}
        num="6.3"
        title={ts("Asynchronous serial transfer")}
        lead={t("Over a single wire there is no room for a strobe. Instead each character travels in a frame: a start bit announces it, the data bits follow least significant first, and stop bits return the line to rest.")}
      >
        <SerialFrame />
      </Section>

      <Section
        mod={mod}
        num="6.4"
        title={ts("Modes of transfer")}
        lead={t("Who moves the data, and who waits? With programmed I/O the CPU does everything; with interrupts it is called only when a word is ready; with DMA a controller takes over the bus and the CPU only starts and finishes the job.")}
      >
        <TransferModes />
      </Section>

      <Section
        mod={mod}
        num="6.5"
        title={ts("Priority interrupt")}
        lead={t("When several devices interrupt at once, the CPU must pick one and find its service routine. Hardware does both: a daisy chain decides by position, a parallel priority circuit decides with an encoder and lets software mask devices.")}
      >
        <PriorityInterrupt />
      </Section>

      <Section
        mod={mod}
        num="6.6"
        title={ts("Bus arbitration")}
        lead={t("A CPU, DMA controllers and I/O processors may all want the system bus. Only one can drive it at a time, so an arbiter grants it: by position in a chain, through a priority encoder, or by polling each master in turn.")}
      >
        <BusArbitration />
      </Section>

      <Section
        mod={mod}
        num="6.7"
        title={ts("I/O in the basic computer")}
        lead={t("Mano's basic computer has one keyboard and one printer, each with a data register and a flag. Six instructions handle them, and a single interrupt flip-flop decides whether the CPU polls or gets interrupted.")}
      >
        <ManoIo />
      </Section>

      <Section
        mod={mod}
        num="6.8"
        title={ts("Input–output processor (IOP)")}
        lead={t("Large machines give I/O its own processor. The CPU hands it a program of command words and walks away; the IOP runs the transfers and reports back once.")}
      >
        <Iop />
      </Section>

      <Section
        mod={mod}
        num="6.9"
        title={ts("Serial communication protocols")}
        lead={t("Beyond single characters, data links send whole frames between computers. The frame format must mark where a frame starts and ends, even when the data contains the very pattern used as a marker.")}
      >
        <LinkProtocols />
      </Section>
    </div>
  );
}
