import { formatPercent, formatRupees, formatShortDate, formatWeight, indiaDate } from "@tola/core";
import { useFocusEffect, useIsFocused } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedReaction, useAnimatedScrollHandler, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaFrame } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { type GoldFilter, type Household, useHousehold } from "@/data";
import { addGold, setAddOwner } from "@/lib/add-gold";
import { feel } from "@/lib/feel";
import { plural } from "@/lib/plural";
import { type ColorValue, fonts, LARGE_TEXT, MAX_WIDTH, space, useTheme } from "@/theme";
import { BodySheet, Button, CountUp, HomeJewel, homeJewelHeight, Icon, RateNotice, RateRow, ScopeHeading, Txt } from "@/ui";

import { ExplainSheet } from "../explain/explain-sheet";
import type { Topic } from "../explain/explain-text";
import { RateSheet } from "../rate/rate-sheet";
import { useRateRefresh } from "../rate/use-rate-refresh";
import { Figures } from "./figures";
import { FilterSheet } from "./filter-sheet";
import { filterTitle } from "./filter-title";
import { Split } from "./split";
import { StickyBar } from "./sticky-bar";
import { ValueOverTime } from "./value-over-time";
import { WorthALook } from "./worth-a-look";

// From these the total is set smaller, to stay inside the jewel.
const CRORE_PAISE = 1_00_00_000_00;
const HUNDRED_CRORE_PAISE = 100 * CRORE_PAISE;
const BAR_FROM = 0.72;

export function DashboardScreen() {
  const [chosen, setChosen] = useState<GoldFilter | null>(null);
  const household = useHousehold(chosen);
  // Deleting the last piece it showed would leave the filter with nothing, and no way to see why.
  const gone = household !== undefined && chosen !== null && !household.choices[chosen.by].includes(chosen.key);
  useEffect(() => {
    if (gone) setChosen(null);
  }, [gone]);

  const owner = chosen?.by === "member" ? chosen.key : null;
  useFocusEffect(useCallback(() => setAddOwner(owner), [owner]));

  if (!household || gone) return null;
  return <Home household={household} filter={chosen} onFilter={setChosen} />;
}

type HomeProps = {
  household: Household;
  filter: GoldFilter | null;
  onFilter: (filter: GoldFilter | null) => void;
};

type Opened = { sheet: "filter" | "rate" } | { sheet: "explain"; topic: Topic };

function Home({ household, filter, onFilter }: HomeProps) {
  const { color, memberColor, memberTint } = useTheme();
  const { width, height } = useSafeAreaFrame();
  const focused = useIsFocused();
  const [opened, setOpened] = useState<Opened | null>(null);
  const [past, setPast] = useState(false);
  const { refreshing, refresh } = useRateRefresh(household.rate);
  const { overview, rate, stale, members, choices } = household;
  const { valuePaise } = overview;

  const page = Math.min(width, MAX_WIDTH);
  const scrollY = useSharedValue(0);
  const bar = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });
  useAnimatedReaction(
    () => scrollY.value > page * BAR_FROM,
    (now, before) => {
      if (before === null || now === before) return;
      bar.value = withTiming(now ? 1 : 0, { duration: 260 });
      scheduleOnRN(setPast, now);
    },
  );

  const title = filterTitle(filter, members);
  const heading = {
    title,
    filtered: filter !== null,
    onPick: () => setOpened({ sheet: "filter" }),
    onClear: () => {
      feel.choose();
      onFilter(null);
    },
  };

  // One person's colour when it's all theirs, or when the filter picks them.
  const alone = filter?.by === "member" ? filter.key : choices.member.length === 1 ? choices.member[0] : undefined;
  const person = members.find((member) => member.id === alone)?.index;
  const empty = household.everyPieceCount === 0;
  const art = empty ? "empty" : (person ?? (choices.member.length > 3 ? "bigFamily" : "family"));
  const tint: ColorValue = person === undefined || empty ? "sand" : memberTint(person);

  const priced = rate !== null && valuePaise !== null;
  const rateDay = rate ? formatShortDate(indiaDate(rate.asOf)) : "";
  const showRate = () => setOpened({ sheet: "rate" });
  const rateNotice = rate ? (
    <RateNotice
      title={`Using the price from ${rateDay}`}
      body={`${formatRupees(rate.pricePaisePerGram)} a gram of 24K. Tola couldn't get a newer one.`}
      more={{ title: "See 22K and 18K", onPress: showRate }}
      busy={refreshing}
      onRetry={refresh}
    />
  ) : (
    <RateNotice
      title="No gold price yet"
      body={`Tola needs the internet once to get it.${empty ? "" : " Your gold is saved."}`}
      busy={refreshing}
      onRetry={refresh}
    />
  );
  const rateRow = rate ? (
    <RateRow
      label={household.rateIsToday ? "24K today" : `24K on ${rateDay}`}
      price={formatRupees(rate.pricePaisePerGram)}
      recent={household.recentPrices.map((day) => day.pricePaisePerGram)}
      onPress={showRate}
    />
  ) : null;
  const current = rate !== null && !stale;
  const hasGraph = household.pieces.some((piece) => piece.acquiredOn !== null && piece.kind !== "manual");

  return (
    <View style={[styles.fill, { backgroundColor: color.bg }]}>
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={styles.content}>
        <HomeJewel art={art} tint={tint} turning={focused && !past && opened === null} scrollY={scrollY}>
          {empty ? (
            <Welcome page={page} />
          ) : (
            <Total household={household} heading={heading} page={page} rateDay={rateDay} />
          )}
        </HomeJewel>
        <BodySheet minHeight={height - homeJewelHeight(width) + 30}>
          {empty ? (
            <View style={styles.start}>
              <Button title="Add your first piece" variant="primary" onPress={() => addGold(null)} />
              <Txt variant="small" color="textMuted" style={styles.centre}>
                Weight and purity are enough to begin. Price, date and bill can wait, and everything stays on this phone.
              </Txt>
              {current ? rateRow : rateNotice}
            </View>
          ) : (
            <View style={styles.sections}>
              <View>
                {valuePaise !== null ? (
                  <Figures
                    returns={overview.returns}
                    pieceCount={overview.pieceCount}
                    onExplain={(topic) => setOpened({ sheet: "explain", topic })}
                  />
                ) : null}
                {current ? null : rateNotice}
              </View>
              {rate && hasGraph ? (
                <ValueOverTime
                  title={`${title} over time`}
                  household={household}
                  rate={rate}
                  color={person === undefined ? "goldMark" : memberColor(person)}
                />
              ) : null}
              {current ? rateRow : null}
              {priced ? <WorthALook household={household} onRate={showRate} /> : null}
              <Split
                household={household}
                filter={filter}
                onFilter={(next) => {
                  feel.choose();
                  onFilter(next);
                }}
              />
            </View>
          )}
        </BodySheet>
      </Animated.ScrollView>

      {empty ? null : (
        <StickyBar shown={past} down={bar}>
          <ScopeHeading {...heading} />
          <Txt variant="figure" numberOfLines={1} adjustsFontSizeToFit style={styles.barTotal}>
            {valuePaise === null ? formatWeight(overview.weightMg) : formatRupees(valuePaise)}
          </Txt>
        </StickyBar>
      )}

      {opened?.sheet === "filter" ? (
        <FilterSheet
          household={household}
          filter={filter}
          onClose={() => setOpened(null)}
          onPick={(next) => {
            feel.choose();
            onFilter(next);
          }}
        />
      ) : null}
      {opened?.sheet === "rate" && rate ? (
        <RateSheet rate={rate} household={household} onClose={() => setOpened(null)} />
      ) : null}
      {opened?.sheet === "explain" ? <ExplainSheet topic={opened.topic} onClose={() => setOpened(null)} /> : null}
    </View>
  );
}

type TotalProps = {
  household: Household;
  heading: Parameters<typeof ScopeHeading>[0];
  page: number;
  rateDay: string;
};

/** Everything inside the jewel. */
function Total({ household, heading, page, rateDay }: TotalProps) {
  const inside = useWindowDimensions().fontScale < LARGE_TEXT;
  const { overview, stale, rateIsToday } = household;
  const { valuePaise, weightMg, pieceCount, sinceYesterday } = overview;
  const part =
    valuePaise === null || valuePaise < CRORE_PAISE ? 0.135 : valuePaise < HUNDRED_CRORE_PAISE ? 0.112 : 0.094;
  const size = { fontSize: page * part, lineHeight: page * part * 1.12 };
  // Inside the jewel there's only so much room for the phone's text size.
  const limit = inside ? { maxFontSizeMultiplier: 1.1 } : {};

  return (
    <View style={[styles.total, inside && { maxWidth: page * 0.7 }]}>
      <ScopeHeading {...heading} maxWidth={page * 0.7} />
      {valuePaise === null ? (
        <>
          <Txt variant="big" {...limit} style={size}>
            {weightMg > 0 ? formatWeight(weightMg) : plural(pieceCount, "piece")}
          </Txt>
          {weightMg > 0 ? (
            <Txt {...limit} color="textMuted">
              Total weight
            </Txt>
          ) : null}
        </>
      ) : (
        <>
          <CountUp variant="big" {...limit} value={valuePaise} format={formatRupees} style={size} />
          {weightMg > 0 ? (
            <Txt variant="stat" {...limit} style={styles.weight}>
              {formatWeight(weightMg)}
            </Txt>
          ) : null}
          {weightMg === 0 ? null : sinceYesterday ? (
            <Change {...sinceYesterday} limit={limit} />
          ) : stale || !rateIsToday ? (
            <Txt variant="label" {...limit} color="textMuted">
              {`at the price from ${rateDay}`}
            </Txt>
          ) : null}
        </>
      )}
    </View>
  );
}

type ChangeProps = { changePaise: number; changeBps: number; limit: { maxFontSizeMultiplier?: number } };

function Change({ changePaise, changeBps, limit }: ChangeProps) {
  const size = formatRupees(Math.abs(changePaise));
  if (size === "₹0") {
    return (
      <Txt variant="label" {...limit} color="textMuted">
        Same as yesterday
      </Txt>
    );
  }
  const down = changePaise < 0;
  const ink = down ? "negative" : "positive";
  const percent = formatPercent(Math.abs(changeBps));
  return (
    <View
      accessible
      accessibilityLabel={`${down ? "Down" : "Up"} ${size}, ${percent}, since yesterday`}
      style={styles.change}
    >
      <View style={styles.changeLine}>
        <Icon name={down ? "fall" : "rise"} size={15} strokeWidth={2.2} color={ink} />
        <Txt {...limit} color={ink} style={styles.changeText}>{`${size} (${percent})`}</Txt>
      </View>
      <Txt variant="label" {...limit} color={ink} style={styles.since}>
        since yesterday
      </Txt>
    </View>
  );
}

function Welcome({ page }: { page: number }) {
  return (
    <View style={[styles.total, { maxWidth: page * 0.62 }]}>
      <Txt variant="title" accessibilityRole="header" maxFontSizeMultiplier={1.2} style={styles.centre}>
        Your family's gold, in one place
      </Txt>
      <Txt variant="small" color="textMuted" maxFontSizeMultiplier={1.2} style={styles.centre}>
        Every piece, what it weighs and what it's worth today
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingBottom: space[6] },
  sections: { gap: space[6] },
  start: { gap: 14 },
  centre: { textAlign: "center" },
  total: { alignItems: "center" },
  weight: { marginTop: 2, marginBottom: 6 },
  change: { alignItems: "center" },
  changeLine: { flexDirection: "row", alignItems: "center", gap: 3 },
  changeText: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 21 },
  since: { fontFamily: fonts.regular },
  barTotal: { flexShrink: 1 },
});
