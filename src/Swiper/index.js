import React, {
    useEffect,
    useRef,
    useState,
  } from "react";
  
  import {
    Swiper,
    SwiperSlide,
  } from "swiper/react";
  
  import "swiper/css";
  import "./index.css";
  
  import SwiperItem from "./SwiperItem";
  import { items } from "./list";
  
  const GAP = 8;
  const AUTO_SPEED = 30;
  const MOVE = 150;
  const MOVE_DURATION = 700;
  
  const easeOutCubic = (t) =>
    1 - Math.pow(1 - t, 3);
  
  const SwiperComponent = ({
    autoScroll = false,
  }) => {
    const swiperRef = useRef(null);
    const frameRef = useRef(null);
    const lastTimeRef = useRef(null);
  
    const autoXRef = useRef(0);
    const navXRef = useRef(0);
    const widthRef = useRef(0);
    const pausedRef = useRef(false);
  
    const navRef = useRef({
      from: 0,
      to: 0,
      startedAt: null,
    });
  
    const [overflow, setOverflow] =
      useState(false);
  
    const [copies, setCopies] =
      useState(1);
  
    const shouldAutoScroll =
      autoScroll && overflow;
  
    const measure = (swiper) => {
      if (
        !swiper?.slides?.length ||
        !items.length
      ) {
        return;
      }
  
      let width = 0;
  
      for (let i = 0; i < items.length; i++) {
        width += swiper.slides[i].offsetWidth;
  
        if (i < items.length - 1) {
          width += GAP;
        }
      }
  
      widthRef.current = width;
  
      const hasOverflow =
        width > swiper.width;
  
      setOverflow(hasOverflow);
  
      setCopies(
        hasOverflow && autoScroll
          ? Math.max(
              3,
              Math.ceil(swiper.width / width) +
                3
            )
          : 1
      );
    };
  
    useEffect(() => {
      const swiper = swiperRef.current;
  
      if (
        !shouldAutoScroll ||
        !swiper ||
        !widthRef.current
      ) {
        return;
      }
  
      autoXRef.current =
        -widthRef.current;
  
      navXRef.current = 0;
  
      navRef.current = {
        from: 0,
        to: 0,
        startedAt: null,
      };
  
      swiper.setTransition(0);
      swiper.setTranslate(
        autoXRef.current
      );
  
      lastTimeRef.current = null;
    }, [
      shouldAutoScroll,
      copies,
    ]);
  
    useEffect(() => {
      if (!shouldAutoScroll) {
        cancelAnimationFrame(
          frameRef.current
        );
  
        frameRef.current = null;
        lastTimeRef.current = null;
  
        return;
      }
  
      const animate = (time) => {
        const swiper = swiperRef.current;
        const width = widthRef.current;
  
        if (
          !swiper ||
          swiper.destroyed ||
          !width
        ) {
          frameRef.current =
            requestAnimationFrame(animate);
  
          return;
        }
  
        if (lastTimeRef.current === null) {
          lastTimeRef.current = time;
        }
  
        const dt = Math.min(
          (time - lastTimeRef.current) /
            1000,
          0.05
        );
  
        lastTimeRef.current = time;
  
        if (!pausedRef.current) {
          autoXRef.current -=
            AUTO_SPEED * dt;
        }
  
        const nav = navRef.current;
  
        if (nav.startedAt !== null) {
          const progress = Math.min(
            (time - nav.startedAt) /
              MOVE_DURATION,
            1
          );
  
          navXRef.current =
            nav.from +
            (nav.to - nav.from) *
              easeOutCubic(progress);
  
          if (progress === 1) {
            nav.startedAt = null;
          }
        }
  
        let x =
          autoXRef.current +
          navXRef.current;
  
        while (x <= -width * 2) {
          autoXRef.current += width;
          x += width;
        }
  
        while (x > -width) {
          autoXRef.current -= width;
          x -= width;
        }
  
        swiper.setTransition(0);
        swiper.setTranslate(x);
  
        frameRef.current =
          requestAnimationFrame(animate);
      };
  
      frameRef.current =
        requestAnimationFrame(animate);
  
      return () => {
        cancelAnimationFrame(
          frameRef.current
        );
  
        frameRef.current = null;
        lastTimeRef.current = null;
      };
    }, [shouldAutoScroll]);
  
    const move = (distance) => {
      const swiper = swiperRef.current;
  
      if (!swiper || !overflow) {
        return;
      }
  
      if (shouldAutoScroll) {
        const nav = navRef.current;
  
        nav.from = navXRef.current;
        nav.to =
          navXRef.current + distance;
        nav.startedAt =
          performance.now();
  
        return;
      }
  
      const target = Math.max(
        swiper.maxTranslate(),
        Math.min(
          swiper.minTranslate(),
          swiper.translate + distance
        )
      );
  
      swiper.setTransition(
        MOVE_DURATION
      );
  
      swiper.setTranslate(target);
      swiper.updateProgress();
    };
  
    if (!items.length) {
      return null;
    }
  
    return (
      <div className="swiper-wrapper-container">
        {overflow && (
          <button
            type="button"
            className="swiper-button-custom"
            onClick={() => move(MOVE)}
            aria-label="Previous items"
          >
            ‹
          </button>
        )}
  
        <div className="swiper-container">
          <Swiper
            slidesPerView="auto"
            spaceBetween={GAP}
            allowTouchMove={
              overflow &&
              !shouldAutoScroll
            }
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
  
              requestAnimationFrame(() =>
                measure(swiper)
              );
            }}
            onResize={measure}
            onSlidesUpdated={(swiper) =>
              requestAnimationFrame(() =>
                measure(swiper)
              )
            }
          >
            {Array.from(
              { length: copies },
              (_, copy) =>
                items.map((item) => (
                  <SwiperSlide
                    key={`${copy}-${item.id}`}
                  >
                    <div
                      onPointerEnter={() => {
                        pausedRef.current =
                          true;
                      }}
                      onPointerLeave={() => {
                        pausedRef.current =
                          false;
  
                        lastTimeRef.current =
                          null;
                      }}
                    >
                      <SwiperItem
                        item={item}
                      />
                    </div>
                  </SwiperSlide>
                ))
            )}
          </Swiper>
        </div>
  
        {overflow && (
          <button
            type="button"
            className="swiper-button-custom"
            onClick={() => move(-MOVE)}
            aria-label="Next items"
          >
            ›
          </button>
        )}
      </div>
    );
  };
  
  export default SwiperComponent;