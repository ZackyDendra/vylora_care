import React from "react";
import {
  iskEducationItems,
  iskVideo,
  nonPharmacologyTherapy,
  pharmacologyTherapy,
} from "@/data/iskEducation";

export default function IskEducationSection() {
  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-pink-100 bg-white p-4 shadow-sm">
        <h2 className="text-base font-semibold text-gray-900">
          Video Patofisiologi ISK
        </h2>
        <p className="mt-1 text-sm text-gray-700">{iskVideo.title}</p>
        <p className="text-xs text-gray-500">Channel: {iskVideo.channel}</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-gray-600">
          {iskVideo.highlights.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <a
          href={iskVideo.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-block rounded-lg bg-pink-600 px-3 py-2 text-xs font-medium text-white hover:bg-pink-700"
        >
          Buka Video Patofisiologi di YouTube
        </a>
      </div>

      <div className="space-y-3">
        {iskEducationItems.map((item) => (
          <article
            key={item.id}
            className="rounded-2xl border border-pink-100 bg-white p-4 shadow-sm"
          >
            <h3 className="text-sm font-semibold text-gray-900">{item.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-gray-700">
              {item.summary}
            </p>
            <p className="mt-2.5 border-t border-gray-100 pt-2 text-xs text-gray-500">
              <span className="font-medium text-gray-700">Referensi:</span>{" "}
              {item.reference}
            </p>
          </article>
        ))}
      </div>

      <div className="rounded-2xl border border-pink-100 bg-white p-4 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900">
          Acuan Terapi Farmakologi (Obat)
        </h3>
        <p className="mt-1 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-900">
          {pharmacologyTherapy.disclaimer}
        </p>
        <p className="mt-3 text-xs font-semibold text-gray-800">
          Contoh Golongan/Obat Antibiotik Acuan:
        </p>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-xs text-gray-700">
          {pharmacologyTherapy.antibiotics.map((drug) => (
            <li key={drug}>{drug}</li>
          ))}
        </ul>
        <p className="mt-3 text-xs font-semibold text-gray-800">
          Terapi Simtomatik / Pereda Nyeri:
        </p>
        <p className="mt-1 text-xs leading-relaxed text-gray-700">
          {pharmacologyTherapy.symptomatic}
        </p>
      </div>

      <div className="rounded-2xl border border-pink-100 bg-white p-4 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900">
          Terapi Non-Farmakologi & Pencegahan
        </h3>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-gray-700">
          {nonPharmacologyTherapy.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}