FROM ubuntu/apache2

RUN rm -f /var/www/html/index.html \
    && a2dissite 000-default.conf \
    && a2enmod proxy proxy_http proxy_wstunnel

COPY index.html /var/www/html/
COPY assets/ /var/www/html/assets/
COPY css/ /var/www/html/css/
COPY pages/ /var/www/html/pages/
COPY js/*.js /var/www/html/js/
COPY deploy/web/nexuschat.conf /etc/apache2/sites-available/nexuschat.conf

RUN sed -i "s|    apiBaseUrl: .*|    apiBaseUrl: '/api/',|" /var/www/html/js/env.js \
    && a2ensite nexuschat.conf
