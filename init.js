/* global require, PluginHost, App */

require(['dojo/_base/kernel', 'dojo/ready'], function  (dojo, ready) {
	ready(function() {
		let rows = [];

		const observer = new ResizeObserver((/*entries*/) => {
			fit_rows(rows);
		});

		function fit_rows(rows) {
			const num_columns = window.getComputedStyle(App.byId('headlines-frame')).gridTemplateColumns.split(' ').length;

			if (num_columns < 2)
				return;

			rows.slice(num_columns).forEach((row, idx) => {
				const prev = rows[idx];
				const delta_height = prev.offsetHeight - prev.querySelector('.content').offsetHeight - prev.querySelector('.header').offsetHeight;

				row.style.marginTop = `-${delta_height}px`;
			});
		}

		PluginHost.register(PluginHost.HOOK_HEADLINES_RENDERED, function() {

			if (!App.isCombinedMode() || !App.getInitParam("cdm_expanded") || !App.getInitParam("cdm_enable_grid"))
				return;

			rows = [...App.findAll("div[id*=RROW]")];

			rows.forEach((row) => {
				observer.observe(row);
			})

			return true;
		});
	});
});
