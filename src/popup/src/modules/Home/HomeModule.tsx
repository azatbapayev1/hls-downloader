import React from "react";
import HomeView from "./HomeView";
import useHomeController from "./HomeController";

const HomeModule = () => {
  const props = useHomeController();
  return <HomeView {...props} />;
};

export default HomeModule;
