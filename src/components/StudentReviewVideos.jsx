import React, { useState, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Keyboard, Mousewheel, A11y } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import { BASE_URL } from '../config';
import './StudentReviewVideos.css';

// Swiper's loop mode needs more slides than are visible at once.
const MIN_LOOP_SLIDES = 10;

const getYoutubeVideoId = (url = '') => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

// oar2 is the full-height thumbnail of a Short. YouTube answers with a tiny
// 120px placeholder when it does not exist, so fall back to the standard one.
const handleThumbnailLoad = (e, videoId) => {
  const img = e.currentTarget;
  if (img.naturalWidth <= 120 && !img.src.includes('hqdefault')) {
    img.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  }
};

const StudentReviewVideos = () => {
  const [videos, setVideos] = useState([]);
  const [playingKey, setPlayingKey] = useState(null);
  const [prevEl, setPrevEl] = useState(null);
  const [nextEl, setNextEl] = useState(null);

  useEffect(() => {
    fetch(`${BASE_URL}/api/review-videos`)
      .then(res => res.json())
      .then(data => setVideos(Array.isArray(data) ? data : []))
      .catch(err => console.error("Error fetching review videos:", err));
  }, []);

  const items = videos
    .map(v => ({ ...v, videoId: getYoutubeVideoId(v.youtubeUrl) }))
    .filter(v => v.videoId);

  if (items.length === 0) return null;

  const shouldLoop = items.length >= 3;
  const copies = shouldLoop ? Math.ceil(MIN_LOOP_SLIDES / items.length) : 1;
  const slides = Array.from({ length: copies }).flatMap((_, copy) =>
    items.map(item => ({ ...item, key: `${item.id}-${copy}` }))
  );

  return (
    <div className="container py-5">
      <div className="text-center mb-4">
        <h2 className="fw-bold" style={{ color: 'var(--color-primary)', fontSize: '2.5rem' }}>Student Review Videos</h2>
        <p className="text-muted">Hear directly from our successful students!</p>
      </div>

      <div className={`srv-carousel${shouldLoop ? ' srv-looping' : ''}`}>
        <button type="button" ref={setPrevEl} className="srv-nav srv-prev" aria-label="Previous video">
          <i className="fa fa-chevron-left" aria-hidden="true"></i>
        </button>

        <Swiper
          modules={[Navigation, Keyboard, Mousewheel, A11y]}
          className="srv-swiper"
          slidesPerView="auto"
          spaceBetween={24}
          loop={shouldLoop}
          centeredSlides={shouldLoop}
          centerInsufficientSlides={!shouldLoop}
          slideToClickedSlide={shouldLoop}
          grabCursor
          navigation={{ prevEl, nextEl }}
          keyboard={{ enabled: true }}
          mousewheel={{ forceToAxis: true }}
          // Stop the current video as soon as the carousel moves away from it.
          // (slideChange also fires when the centre slide is clicked, so it can't be used here.)
          onRealIndexChange={() => setPlayingKey(null)}
        >
          {slides.map(v => (
            <SwiperSlide key={v.key}>
              {({ isActive }) => (
                <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                  <div className="srv-frame">
                    {playingKey === v.key ? (
                      <iframe
                        src={`https://www.youtube.com/embed/${v.videoId}?autoplay=1&playsinline=1&rel=0`}
                        title={`${v.studentName}'s Review`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen>
                      </iframe>
                    ) : (
                      // A thumbnail instead of an iframe, so dragging over a video still scrolls the carousel.
                      <button
                        type="button"
                        className="srv-thumb"
                        aria-label={`Play ${v.studentName}'s review`}
                        onClick={() => {
                          // A side video first slides to the centre; the centre one plays.
                          if (!shouldLoop || isActive) setPlayingKey(v.key);
                        }}
                      >
                        <img
                          src={`https://i.ytimg.com/vi/${v.videoId}/oar2.jpg`}
                          alt=""
                          loading="lazy"
                          draggable="false"
                          onLoad={e => handleThumbnailLoad(e, v.videoId)}
                        />
                        <span className="srv-play"><i className="fa fa-play" aria-hidden="true"></i></span>
                      </button>
                    )}
                  </div>
                  <div className="card-body bg-light text-center py-3">
                    <h6 className="fw-bold mb-0 text-dark">{v.studentName}</h6>
                  </div>
                </div>
              )}
            </SwiperSlide>
          ))}
        </Swiper>

        <button type="button" ref={setNextEl} className="srv-nav srv-next" aria-label="Next video">
          <i className="fa fa-chevron-right" aria-hidden="true"></i>
        </button>
      </div>
    </div>
  );
};

export default StudentReviewVideos;
