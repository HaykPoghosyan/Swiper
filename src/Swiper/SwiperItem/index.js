import React from "react";
import "./index.css";

const SwiperItem = ({ item }) => {
  return (
    <div className="swiper-item">
      {item.name}
    </div>
  );
};

export default SwiperItem;