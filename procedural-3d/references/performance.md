# Measure the work that produces the image

Record backend, reported adapter, browser or runtime version, build, output pixels, internal render size, device pixel ratio, quality, seed, view, times, warm-up and whether auxiliary passes ran. Unknown adapter means unknown acceleration. Keep timing and screenshot runs separate.

## A fast average hides a bad experience

|Aspect|Guidance|
|---|---|
|Symptom|Motion hitches at a view change, while a dashboard claims stable playback. A faster GPU appears to make no difference.|
|Cause|Short windows miss cold work, refresh caps conceal headroom and CPU submission, GPU execution and presentation are being conflated.|
|Technique|Time first-use compilation separately. Warm representative views and measure consecutive presentation intervals during normal playback. Also replay fixed time windows for cost comparisons. Record mean, p95 and worst intervals with their timestamps. Time CPU updates and submission separately. Use asynchronous GPU timing if available and reject invalid samples.|
|Why it works|Different measurements answer different questions. Tail intervals locate the offending view. Repeated controlled windows help distinguish load variance from a change in rendering cost.|
|Verify|Run the same route twice, include a difficult cut and compare resolution and quality. Repeat with a fresh process. State if test cadence differs from live playback.|
|Common mistakes|Averaging instantaneous FPS, counting screenshots or encoder writes, claiming a hardware target from software rendering, or calling a refresh ceiling a benchmark of GPU capacity.|
|Skip or adapt|For an offline renderer measure time per completed frame, peak memory and consistency separately. Interactive targets still need live timing.|

For N positive intervals in milliseconds, throughput = 1000N / sum(intervals). The frame budget is 1000 / targetFPS ms. A p95 above budget means the slow end needs investigation even if the mean is fine. Keep the original order to locate spikes before sorting a copy for percentiles.

## The frame is slow but the bottleneck is unclear

|Aspect|Guidance|
|---|---|
|Symptom|Lowering detail hurts the image without improving the slow view.|
|Cause|An unrelated pass dominates, or the last draw reset the counters and hid work.|
|Technique|Reset counters once before the entire frame. Include shadows, reflections and post. Halve both internal dimensions, then restore them. Separately disable one auxiliary pass, replace expensive shading with a flat output, and lower geometry density. Change one variable per run. Record milliseconds and visual loss.|
|Why it works|Half dimensions reduce sample area to a quarter. A strong response suggests pixel cost. A large change only after removing a second view points to duplicated work. High submission time with many tiny draws warrants a batching test.|
|Verify|Retest the suspected cause with a narrower toggle and the same camera. Compare medians across repeat runs before attributing a gain.|
|Common mistakes|Treating correlations as proof, changing the camera during the test, using blocking readback each frame or measuring only the main scene.|
|Skip or adapt|When all variants hit refresh, use valid GPU timings or an uncapped controlled stress view. Report headroom as unknown otherwise.|

## A small nearby feature promotes a whole landscape

|Aspect|Guidance|
|---|---|
|Symptom|Triangle count spikes when approaching one clump. Large portions of an invisible ring or forest render at close detail.|
|Cause|A single bound controls culling or level of detail for a large batch. Reflection and shadow passes may repeat it.|
|Technique|Partition circular terrain into sectors. Use smaller cells along traveled corridors, larger cells farther out. Keep distant instances at stable positions with simpler silhouettes. Cull by conservative bounds including wind. Match reflected geometry detail to reflected pixel size. Reduce unnecessary distant shadow casters.|
|Why it works|Smaller bounds reject invisible work and limit promotion to the region that benefits. Coarser passes can preserve the image if their changes are below the reflected footprint.|
|Verify|Log calls, triangles and time from the most expensive angle. Check the cell crossing frame by frame, including its shadow and reflection. Reject a gain that adds distracting pops.|
|Common mistakes|One mesh per twig, slicing every distant cell too finely, unbounded draw-call growth, changing silhouettes at the switch, or carrying hidden hysteresis into deterministic seeks.|
|Skip or adapt|If CPU submission dominates, merge distant cells instead. For replay derive thresholds from current state or restore explicit LOD state.|

## Quality tiers or long runs degrade unpredictably

|Aspect|Guidance|
|---|---|
|Symptom|Changing presets alters the layout, leaves ghost targets, or increases retained resource counts each cycle.|
|Cause|Quality controls change random draws or allocate new geometry, textures and targets without releasing previous owners.|
|Technique|Keep world IDs and layout stable. Reduce reflection resolution, effect samples, far detail, shadow coverage and finally internal resolution as measured. Share immutable meshes, pool transient data and dispose owned resources on replacement. Reuse render targets across frames.|
|Why it works|Separate representation from placement. A bounded allocation cycle prevents the cost of old settings persisting.|
|Verify|Warm all variants. Repeat the same sequence and resolution toggles. Compare renderer resource counts, heap and available GPU memory at the same endpoint. Check silhouettes and focus under every tier.|
|Common mistakes|Interpreting shader warm-up as a leak, claiming stable counters prove no leak, disposing shared resources prematurely, or skipping the lowest tier.|
|Skip or adapt|If a full reload is an acceptable, disclosed rebuild boundary, prefer it to an unsafe partial rebuild. Still test for stale listeners and retained references.|
