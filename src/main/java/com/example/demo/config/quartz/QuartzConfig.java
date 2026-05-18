/*
 * Copyright 2026 Pham Thai Thien An
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

package com.example.demo.config.quartz;


import org.quartz.JobDetail;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.quartz.CronTriggerFactoryBean;
import org.springframework.scheduling.quartz.JobDetailFactoryBean;
import org.springframework.util.Assert;

import java.util.HashMap;

@Configuration
public class QuartzConfig {
    @Bean
    public JobDetailFactoryBean scanPdfJobDetail() {
        JobDetailFactoryBean factory = new JobDetailFactoryBean();
        factory.setJobClass(QuartzJobLauncher.class); // or QuartzServiceInvokerJob
        factory.setName("scanPdfFileJobDetail");
        factory.setGroup("batch-jobs");
        // pass jobName to job's JobDataMap so jobLauncher knows which Job to run:
        var map = new HashMap<String, Object>();
        map.put("jobName", "scanPdfFileJob");
        factory.setJobDataAsMap(map);
        factory.setDurability(true);
        return factory;
    }
    @Bean
    public CronTriggerFactoryBean scanPdfTrigger(
            @Qualifier("scanPdfJobDetail") JobDetail scanPdfJobDetail) {
        CronTriggerFactoryBean trigger = new CronTriggerFactoryBean();
        Assert.notNull(scanPdfJobDetail, "JobDetail must not be null");
        trigger.setJobDetail(scanPdfJobDetail);
        trigger.setCronExpression("0 0/1 * * * ?"); // every 5 minutes - change as required
        trigger.setName("scanPdfTrigger");
        return trigger;
    }
    @Bean
    public JobDetailFactoryBean judgmentJobDetail() {
        JobDetailFactoryBean factory = new JobDetailFactoryBean();
        factory.setJobClass(QuartzJobLauncher.class); // or QuartzServiceInvokerJob
        factory.setName("judgmentJobDetail");
        factory.setGroup("batch-jobs");
        // pass jobName to job's JobDataMap so jobLauncher knows which Job to run:
        var map = new HashMap<String, Object>();
        map.put("jobName", "judgmentJob");
        factory.setJobDataAsMap(map);
        factory.setDurability(true);
        return factory;
    }
    @Bean
    public CronTriggerFactoryBean judgmentTrigger(
            @Qualifier("judgmentJobDetail") JobDetail judgmentJobDetail) {
        CronTriggerFactoryBean trigger = new CronTriggerFactoryBean();
        Assert.notNull(judgmentJobDetail, "JobDetail must not be null");
        trigger.setJobDetail(judgmentJobDetail);
        trigger.setCronExpression("0 0/1 * * * ?"); // every 5 minutes - change as required
        trigger.setName("judgmentTrigger");
        return trigger;
    }

    @Bean
    public JobDetailFactoryBean summaryJobDetail() {
        JobDetailFactoryBean factory = new JobDetailFactoryBean();
        factory.setJobClass(QuartzJobLauncher.class); // or QuartzServiceInvokerJob
        factory.setName("summaryJobDetail");
        factory.setGroup("batch-jobs");
        // pass jobName to job's JobDataMap so jobLauncher knows which Job to run:
        var map = new HashMap<String, Object>();
        map.put("jobName", "summaryJob");
        factory.setJobDataAsMap(map);
        factory.setDurability(true);
        return factory;
    }
    @Bean
    public CronTriggerFactoryBean summaryTrigger(
            @Qualifier("summaryJobDetail") JobDetail summaryJobDetail) {
        CronTriggerFactoryBean trigger = new CronTriggerFactoryBean();
        Assert.notNull(summaryJobDetail, "summaryJob must not be null");
        trigger.setJobDetail(summaryJobDetail);
        trigger.setCronExpression("0 0/1 * * * ?"); // every 5 minutes - change as required
        trigger.setName("summaryTrigger");
        return trigger;
    }

    @Bean
    public JobDetailFactoryBean checkingSummaryJobDetail() {
        JobDetailFactoryBean factory = new JobDetailFactoryBean();
        factory.setJobClass(QuartzJobLauncher.class); // or QuartzServiceInvokerJob
        factory.setName("checkingSummaryJobDetail");
        factory.setGroup("batch-jobs");
        // pass jobName to job's JobDataMap so jobLauncher knows which Job to run:
        var map = new HashMap<String, Object>();
        map.put("jobName", "checkingSummaryJob");
        factory.setJobDataAsMap(map);
        factory.setDurability(true);
        return factory;
    }
//    @Bean
//    public CronTriggerFactoryBean checkingSummaryTrigger(
//            @Qualifier("checkingSummaryJobDetail") JobDetail checkingSummaryJobDetail) {
//        CronTriggerFactoryBean trigger = new CronTriggerFactoryBean();
//        Assert.notNull(checkingSummaryJobDetail, "checkingSummaryJobDetail must not be null");
//        trigger.setJobDetail(checkingSummaryJobDetail);
//        trigger.setCronExpression("0 0/1 * * * ?"); // every 5 minutes - change as required
//        trigger.setName("checkingSummaryTrigger");
//        return trigger;
//    }
}
