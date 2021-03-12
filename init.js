/* global require, PluginHost, App, Plugins */

require(['dojo/_base/kernel', 'dojo/ready'], function  (dojo, ready) {
	ready(function() {
		Plugins.Grid_Masonry = {
			rows: [],
			observer: new ResizeObserver((entries) => {
				entries.forEach((entry) => Plugins.Grid_Masonry.fit_row(entry.target));
			}),
			fit_row: function(row) {
				const num_columns = window.getComputedStyle(App.byId('headlines-frame')).gridTemplateColumns.split(' ').length;

				if (num_columns < 2)
					return;

				const row_idx = this.rows.indexOf(row);

				if (row_idx != -1) {
					const next = this.rows[row_idx + num_columns];

					if (next && window.getComputedStyle(next).gridColumn == "auto / auto") {
						const delta_height = row.offsetHeight - row.querySelector('.content').offsetHeight - row.querySelector('.header').offsetHeight;

						next.style.marginTop = `-${delta_height}px`;
					}
				}
			},
			init: function() {
				if (!App.isCombinedMode() || !App.getInitParam("cdm_expanded") || !App.getInitParam("cdm_enable_grid"))
					return;

				this.rows = [...App.findAll("div[id*=RROW]")];

				this.rows.forEach((row) => {
					this.observer.observe(row);
				})
			}
		}

		/*function fit_rows(rows) {
			const num_columns = window.getComputedStyle(App.byId('headlines-frame')).gridTemplateColumns.split(' ').length;

			if (num_columns < 2)
				return;

			rows.slice(num_columns).forEach((row, idx) => {
				const prev = rows[idx];
				const delta_height = prev.offsetHeight - prev.querySelector('.content').offsetHeight - prev.querySelector('.header').offsetHeight;

				row.style.marginTop = `-${delta_height}px`;
			});
		}*/

		PluginHost.register(PluginHost.HOOK_HEADLINES_RENDERED, function() {
			Plugins.Grid_Masonry.init();
			return true;
		});
	});
});
