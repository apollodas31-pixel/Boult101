"use client"

import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type SVGProps,
} from "react"
import { AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion"

interface Logo {
  name: string
  id: number
  imgSrc: string
}

interface LogoColumnProps {
  logos: Logo[]
  index: number
  currentTime: number
}

const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

const distributeLogos = (allLogos: Logo[], columnCount: number): Logo[][] => {
  const shuffled = shuffleArray(allLogos)
  return Array.from({ length: columnCount }, () => shuffled)
}

const LogoColumn: React.FC<LogoColumnProps> = React.memo(
  ({ logos, index, currentTime }) => {
    const cycleInterval = 3000
    const columnDelay = index * 200
    const adjustedTime = (currentTime + columnDelay) % (cycleInterval * logos.length)
    const currentIndex = Math.floor(adjustedTime / cycleInterval)
    const finalIndex = (currentIndex + index) % logos.length

    const y = useMotionValue(0);
    const blur = useTransform(y, [0, 10, -20], [0, 8, 6], { clamp: true });

    const currentLogo = useMemo(
      () => logos[finalIndex],
      [logos, finalIndex]
    )

    return (
      <motion.div
        className="relative h-12 w-16 overflow-hidden md:h-16 md:w-24"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          delay: index * 0.1,
          duration: 0.5,
          ease: "easeOut",
        }}
      >
        <AnimatePresence mode="wait">
          {currentLogo && (
            <motion.div
              key={`${currentLogo.id}-${finalIndex}`}
              className="absolute inset-0 flex items-center justify-center"
              style={{ y, filter: useTransform(blur, (v) => `blur(${v}px)`) }}
              initial={{ y: "10%", opacity: 0 }}
              animate={{
                y: "0%",
                opacity: 1,
                transition: {
                  type: "spring",
                  stiffness: 300,
                  damping: 20,
                  mass: 1,
                  bounce: 0.2,
                  duration: 0.5,
                },
              }}
              exit={{
                y: "-20%",
                opacity: 0,
                transition: {
                  type: "tween",
                  ease: "easeIn",
                  duration: 0.3,
                },
              }}
            >
              <img
                src={currentLogo.imgSrc}
                alt={currentLogo.name}
                className="h-10 w-10 max-h-[80%] max-w-[80%] object-contain md:h-12 md:w-12"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    )
  }
)

interface LogoCarouselProps {
  columnCount?: number
  logos: Logo[]
}

export function LogoCarousel({ columnCount = 2, logos }: LogoCarouselProps) {
  const [logoSets, setLogoSets] = useState<Logo[][]>([])
  const [currentTime, setCurrentTime] = useState(0)

  const updateTime = useCallback(() => {
    setCurrentTime((prevTime) => prevTime + 100)
  }, [])

  useEffect(() => {
    const intervalId = setInterval(updateTime, 100)
    return () => clearInterval(intervalId)
  }, [updateTime])

  useEffect(() => {
    const distributedLogos = distributeLogos(logos, columnCount)
    setLogoSets(distributedLogos)
  }, [logos, columnCount])

  return (
    <div className="flex">
      {logoSets.map((logos, index) => (
        <LogoColumn
          key={index}
          logos={logos}
          index={index}
          currentTime={currentTime}
        />
      ))}
    </div>
  )
}

export { LogoColumn }; 