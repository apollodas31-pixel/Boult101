"use client";

import React from "react";
import { LogoCarousel } from "@/components/ui/logo-carousel";

const companyLogos = [
  {
    id: 1,
    name: "Nvidia",
    imgSrc: "/images/companies/nvidia-logo-svgrepo-com.svg",
  },
  {
    id: 2,
    name: "Dell",
    imgSrc: "/images/companies/dell-2-logo-svgrepo-com (1).svg",
  },
  {
    id: 3,
    name: "Uber",
    imgSrc: "/images/companies/uber-12-logo-svgrepo-com.svg",
  },
  { id: 4, name: "IBM", imgSrc: "/images/companies/ibm-logo-svgrepo-com.svg" },
  {
    id: 5,
    name: "Salesforce",
    imgSrc: "/images/companies/salesforce-2-logo-svgrepo-com (1).svg",
  },
  {
    id: 6,
    name: "Netflix",
    imgSrc: "/images/companies/netflix-2-logo-svgrepo-com.svg",
  },
  {
    id: 7,
    name: "Airbnb",
    imgSrc: "/images/companies/airbnb-2-logo-svgrepo-com.svg",
  },
  {
    id: 8,
    name: "Apple",
    imgSrc: "/images/companies/apple-black-logo-svgrepo-com (1).svg",
  },
  {
    id: 9,
    name: "Spotify",
    imgSrc: "/images/companies/spotify-1-logo-svgrepo-com.svg",
  },
  {
    id: 10,
    name: "Microsoft",
    imgSrc: "/images/companies/microsoft-logo-svgrepo-com (1).svg",
  },
  {
    id: 11,
    name: "Google",
    imgSrc: "/images/companies/google-icon-logo-svgrepo-com (1).svg",
  },
];

export function LogoCarouselDemo() {
  return (
    <div className="relative mx-auto flex h-full w-full flex-col items-center justify-center gap-4 overflow-hidden">
      <LogoCarousel logos={companyLogos} columnCount={4} />
    </div>
  );
}

export default LogoCarouselDemo;