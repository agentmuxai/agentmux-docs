#### How a fire reaches the agent

A fire of a persistent `cron` job made by this AgentMux's own scheduler reaches the target agent as a message whose marker says `TRUST=host-verified` and names the job (`JOB=`) and who it runs for (`FOR=`). Only AgentMux's scheduler can set those fields. A message from an agent or a script that merely calls itself cron is `self-declared` and carries no job. A fire still goes through the content check, so `TIER` reads `sensitive` when its text asks for something sensitive, but a proven fire does not stop to ask you.

A scheduled prompt that ends with a run id expects a `report` call (`run_id`, `outcome`, `summary`); without one the run's outcome stays unknown. The [Runs section](/drone/#runs) lists every run, including those that were skipped or missed, with the reason.
