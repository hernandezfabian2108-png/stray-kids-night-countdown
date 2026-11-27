import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import doorsBgAsset from "@/assets/doors-background.jpg.asset.json";
const doorsBg = doorsBgAsset.url;
import { getDay } from "@/lib/days";
import { DAY_CONTENT } from "@/components/days";

export const Route = createFileRoute("/dia/$dia")({
  loader: ({ params }) => {
    const day = getDay(params.dia);
    if (!day) throw notFound();
    return day;
  },
  head: ({ loaderData }) => {
    const title = loaderData?.day === 19 ? "Frascos de luciérnagas · Día 19" : loaderData?.day === 18 ? "Sala de Astronomía · Día 18" : loaderData?.day === 17 ? "Galería Arte al arte · Día 17" : loaderData?.day === 16 ? "Llena el vacío · Día 16" : loaderData?.day === 15 ? "Biblioteca Arte al arte · Día 15" : loaderData?.day === 14 ? "Mi librito STAY · Día 14 · Stray Kids" : loaderData?.day === 13 ? "Café y vinilos · Día 13 · Stray Kids" : loaderData?.day === 12 ? "El hilo rojo del destino · Día 12" : loaderData?.day === 11 ? "Bajo el mismo cielo · Día 11 · Stray Kids" : loaderData?.day === 10 ? "STAY MART · Día 10 · Stray Kids" : loaderData ? `Día ${loaderData.day} · Stray Kids` : "Calendario de Adviento";
    const description = loaderData
      ? loaderData.day === 19 ? "Un prado nocturno con cinco frascos de luciérnagas para destapar, un enjambre que sigue tu dedo y un mensaje final." : loaderData.day === 18 ? "Una sala de astronomía en 3D con el Sol, Saturno, Sirio, un púlsar y TON 618 para girar y descubrir, y una carta final." : loaderData.day === 17 ? "Una galería de arte nocturna con obras maestras en marcos dorados y un último lienzo blanco que guarda el mensaje final." : loaderData.day === 16 ? "Una misión para llenar la oscuridad de nebulosas, estrellas y constelaciones hasta descubrir una carta." : loaderData.day === 15 ? "Una biblioteca de castillo encantado con 16 libros, uno por cada poema de Arte al arte, para abrir y leer página a página." : loaderData.day === 14 ? "Decora un librito argollado flotante con notas a mano, stickers SKZOO, emojis y photocards de Stray Kids en sobres holográficos." : loaderData.day === 13 ? "Prepara un café colombiano con arte latte y pon vinilos de Stray Kids para descubrir una frase secreta." : loaderData.day === 12 ? "Une Bogotá y Cali con el hilo rojo del destino y abre una carta romántica." : loaderData.day === 11 ? "Dibuja en la arena y lanza fuegos artificiales de Stray Kids sobre una playa nocturna." : loaderData.day === 10 ? "Personaliza tu bolsa y explora una tienda coreana de snacks, álbumes y peluches de Stray Kids." : `La sorpresa detrás de la puerta ${loaderData.day} del calendario de Adviento.`
      : "Calendario de Adviento interactivo.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: DayPage,
});

function DayPage() {
  const day = Route.useLoaderData();
  const Content = DAY_CONTENT[day.day];

  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center px-6 py-24">
      <img
        src={doorsBg}
        alt=""
        width={1920}
        height={1088}
        className="fixed inset-0 h-full w-full object-cover"
      />

      <Link
        to="/puertas"
        aria-label="Volver a las puertas"
        className="candy-button fixed left-5 top-20 z-30 grid h-14 w-14 place-items-center sm:left-8"
      >
        <ArrowLeft className="h-6 w-6" strokeWidth={3} />
      </Link>

      <div className="page-enter relative flex flex-col items-center gap-6">
        <span className="door-number text-[clamp(3.5rem,12vw,7rem)] leading-none">{day.day}</span>
        {Content ? (
          <div className="relative">
            <Content />
            <img
              src={day.sticker}
              alt=""
              className="day-sticker pointer-events-none absolute -bottom-[18%] -right-[22%] w-[42%]"
              draggable={false}
            />
          </div>
        ) : (
          <img
            src={day.sticker}
            alt=""
            className="day-sticker w-[min(70vw,320px)]"
            draggable={false}
          />
        )}
      </div>
    </main>
  );
}
