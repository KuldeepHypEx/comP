source 'https://rubygems.org'

# You may use http://rbenv.org/ or https://rvm.io/ to install and use this version
ruby '2.7.5'

# Exclude problematic versions of cocoapods and activesupport that causes build failures.
gem 'activesupport', '>= 6.1.7.5', '!= 7.1.0'
gem 'concurrent-ruby', '< 1.3.4'
gem 'cocoapods', '~> 1.15.2'
gem 'public_suffix', '~> 4.0'

# Ruby 3.4.0 has removed some libraries from the standard library.
gem 'benchmark'
gem 'bigdecimal'
gem 'logger'
gem 'mutex_m'

gem 'fastlane'

plugins_path = File.join(File.dirname(__FILE__), 'fastlane', 'Pluginfile')
eval_gemfile(plugins_path) if File.exist?(plugins_path)
