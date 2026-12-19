import Container from "../../../core/components/Container";
import Reveal from "../../../core/components/Reveal";
import SectionHeading from "../../../core/components/SectionHeading";
import { useLanguage } from "../../../core/hooks/useLanguage";
import { VISIBLE_CATEGORIES } from "../../products/constants/categories";
import CategoryCard from "./CategoryCard";

const GRID_COLUMNS: Record<number, string> = {
  1: "lg:grid-cols-1",
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
};
export default function CategoriesSection() {
  const { t } = useLanguage();

  return (
    <section
      id="categories"
      className="scroll-mt-[calc(var(--header-h)_+_1rem)].py-16 lg:py-24"
    >
      <Container>
        <Reveal direction="top">
          <SectionHeading
            title={t("home.categories.title")}
            subtitle={t("home.categories.subtitle")}
          />
        </Reveal>

        <div
          className={`mt-10 grid grid-cols-2 gap-3 lg:gap-4 ${GRID_COLUMNS[VISIBLE_CATEGORIES.length] ?? "lg:grid-cols-4"}`}
        >
          {VISIBLE_CATEGORIES.map((category, i) => (
            <Reveal key={category.slug} direction="bottom" delay={i * 100}>
              <CategoryCard category={category} index={i + 1} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
