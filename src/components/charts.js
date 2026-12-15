// Tree-shaken Apache ECharts setup (loaded on demand).
import * as echarts from "echarts/core";
import { LineChart, BarChart, PieChart } from "echarts/charts";
import { GridComponent, TooltipComponent, LegendComponent, MarkLineComponent, MarkAreaComponent, DataZoomComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";

echarts.use([LineChart, BarChart, PieChart, GridComponent, TooltipComponent, LegendComponent, MarkLineComponent, MarkAreaComponent, DataZoomComponent, CanvasRenderer]);

export const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export function palette() {
    return [css("--brand"), css("--sky"), css("--amber"), css("--rose"), css("--violet"), css("--teal"), css("--lime"), css("--slate")];
}

export function makeChart(el, option, onCleanup) {
    const chart = echarts.init(el, null, { renderer: "canvas" });
    const text = css("--text-muted"), line = css("--line");
    chart.setOption({
        color: palette(),
        textStyle: { fontFamily: css("--font-ui"), color: text },
        grid: { left: 8, right: 16, top: 36, bottom: 8, containLabel: true },
        tooltip: { trigger: "axis", backgroundColor: css("--surface"), borderColor: line, textStyle: { color: css("--text") } },
        legend: { top: 0, textStyle: { color: text } },
        ...option
    });
    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(el);
    onCleanup?.(() => { ro.disconnect(); chart.dispose(); });
    return chart;
}

export function axisStyle() {
    const line = css("--line"), text = css("--text-muted");
    return { axisLine: { lineStyle: { color: line } }, axisLabel: { color: text }, splitLine: { lineStyle: { color: line, type: "dashed" } } };
}
