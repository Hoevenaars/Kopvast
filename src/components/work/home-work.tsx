import { ProjectReel } from "@/components/work/project-reel";
import { reelSlides } from "@/components/work/project-reel-data";

export function HomeWork() {
  return <ProjectReel slides={reelSlides()} />;
}
